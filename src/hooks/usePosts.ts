import React, { useEffect, useRef, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  query,
  where,
  writeBatch,
} from "firebase/firestore";
import { deleteObject, ref } from "firebase/storage";
import { useAuthState } from "react-firebase-hooks/auth";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { authModalState } from "../atoms/authModalAtom";
import { Community, communityState } from "../atoms/communitiesAtom";
import { Post, postState, PostState, PostVote } from "../atoms/postsAtom";
import { auth, firestore, storage } from "../firebase/clientApp";
import { useRouter } from "next/router";

/**
 * Applies a vote delta to every copy of the post held in state and
 * replaces the current user's vote for it (or removes it if undefined).
 */
const applyVoteToState = (
  prev: PostState,
  postId: string,
  communityId: string,
  voteChange: number,
  userVote?: PostVote
): PostState => {
  const bump = (item: Post) =>
    item.id === postId
      ? { ...item, voteStatus: item.voteStatus + voteChange }
      : item;
  const cached = prev.postsCache[communityId];

  return {
    ...prev,
    postVotes: [
      ...prev.postVotes.filter((item) => item.postId !== postId),
      ...(userVote ? [userVote] : []),
    ],
    posts: prev.posts.map(bump),
    postsCache: cached
      ? { ...prev.postsCache, [communityId]: cached.map(bump) }
      : prev.postsCache,
    selectedPost: prev.selectedPost && bump(prev.selectedPost),
  };
};

const usePosts = (communityData?: Community) => {
  const [user, loadingUser] = useAuthState(auth);
  const [postStateValue, setPostStateValue] = useRecoilState(postState);
  const setAuthModalState = useSetRecoilState(authModalState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const communityStateValue = useRecoilValue(communityState);
  const votesInFlight = useRef(new Set<string>());

  const onSelectPost = (post: Post, postIdx: number) => {
    console.log("HERE IS STUFF", post, postIdx);

    setPostStateValue((prev) => ({
      ...prev,
      selectedPost: { ...post, postIdx },
    }));
    router.push(`/r/${post.communityId}/comments/${post.id}`);
  };

  const onVote = async (
    event: React.MouseEvent<SVGElement, MouseEvent>,
    post: Post,
    vote: number,
    communityId: string
    // postIdx?: number
  ) => {
    event.stopPropagation();
    if (!user?.uid) {
      setAuthModalState({ open: true, view: "login" });
      return;
    }

    // Ignore clicks while a vote on this post is still being written,
    // otherwise a double-click applies the same vote twice.
    if (votesInFlight.current.has(post.id)) return;
    votesInFlight.current.add(post.id);

    const existingVote = postStateValue.postVotes.find(
      (vote) => vote.postId === post.id
    );

    const batch = writeBatch(firestore);
    let voteChange: number;
    let nextVote: PostVote | undefined;

    if (!existingVote) {
      // One vote doc per user per post, keyed by post id
      const postVoteRef = doc(firestore, "users", user.uid, "postVotes", post.id);
      nextVote = {
        id: post.id,
        postId: post.id,
        communityId,
        voteValue: vote,
      };
      batch.set(postVoteRef, nextVote);
      voteChange = vote;
    } else {
      const postVoteRef = doc(
        firestore,
        "users",
        user.uid,
        "postVotes",
        existingVote.id!
      );
      if (existingVote.voteValue === vote) {
        batch.delete(postVoteRef);
        voteChange = -vote;
      } else {
        nextVote = { ...existingVote, voteValue: vote };
        batch.update(postVoteRef, { voteValue: vote });
        voteChange = 2 * vote;
      }
    }

    batch.update(doc(firestore, "posts", post.id), {
      voteStatus: increment(voteChange),
    });

    setPostStateValue((prev) =>
      applyVoteToState(prev, post.id, communityId, voteChange, nextVote)
    );

    try {
      await batch.commit();
    } catch (error) {
      console.log("onVote error", error);
      setPostStateValue((prev) =>
        applyVoteToState(prev, post.id, communityId, -voteChange, existingVote)
      );
    } finally {
      votesInFlight.current.delete(post.id);
    }
  };

  const onDeletePost = async (post: Post): Promise<boolean> => {
    try {
      // Image goes first: storage rules need the post doc to verify the creator
      if (post.imageURL) {
        try {
          await deleteObject(ref(storage, `posts/${post.id}/image`));
        } catch (error: any) {
          if (error?.code !== "storage/object-not-found") throw error;
        }
      }

      // delete post from posts collection
      const postDocRef = doc(firestore, "posts", post.id);
      await deleteDoc(postDocRef);

      // Update post state
      setPostStateValue((prev) => ({
        ...prev,
        posts: prev.posts.filter((item) => item.id !== post.id),
        postsCache: {
          ...prev.postsCache,
          [post.communityId]: prev.postsCache[post.communityId]?.filter(
            (item) => item.id !== post.id
          ),
        },
      }));

      /**
       * Cloud Function will trigger on post delete
       * to delete all comments with postId === post.id
       */
      return true;
    } catch (error) {
      console.log("THERE WAS AN ERROR", error);
      return false;
    }
  };

  const getCommunityPostVotes = async (communityId: string) => {
    const postVotesQuery = query(
      collection(firestore, `users/${user?.uid}/postVotes`),
      where("communityId", "==", communityId)
    );
    const postVoteDocs = await getDocs(postVotesQuery);
    const postVotes = postVoteDocs.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setPostStateValue((prev) => ({
      ...prev,
      postVotes: postVotes as PostVote[],
    }));

    // const unsubscribe = onSnapshot(postVotesQuery, (querySnapshot) => {
    //   const postVotes = querySnapshot.docs.map((postVote) => ({
    //     id: postVote.id,
    //     ...postVote.data(),
    //   }));

    // });

    // return () => unsubscribe();
  };

  useEffect(() => {
    if (!user?.uid || !communityStateValue.currentCommunity?.id) return;
    getCommunityPostVotes(communityStateValue.currentCommunity.id);
  }, [user, communityStateValue.currentCommunity]);

  /**
   * DO THIS INITIALLY FOR POST VOTES
   */
  // useEffect(() => {
  //   if (!user?.uid || !communityData) return;
  //   const postVotesQuery = query(
  //     collection(firestore, `users/${user?.uid}/postVotes`),
  //     where("communityId", "==", communityData?.id)
  //   );
  //   const unsubscribe = onSnapshot(postVotesQuery, (querySnapshot) => {
  //     const postVotes = querySnapshot.docs.map((postVote) => ({
  //       id: postVote.id,
  //       ...postVote.data(),
  //     }));

  //     setPostStateValue((prev) => ({
  //       ...prev,
  //       postVotes: postVotes as PostVote[],
  //     }));
  //   });

  //   return () => unsubscribe();
  // }, [user, communityData]);

  useEffect(() => {
    // Logout or no authenticated user
    if (!user?.uid && !loadingUser) {
      setPostStateValue((prev) => ({
        ...prev,
        postVotes: [],
      }));
      return;
    }
  }, [user, loadingUser]);

  return {
    postStateValue,
    setPostStateValue,
    onSelectPost,
    onDeletePost,
    loading,
    setLoading,
    onVote,
    error,
  };
};

export default usePosts;
