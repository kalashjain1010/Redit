import { useEffect, useState } from "react";
import { doc, getDoc, increment, runTransaction } from "firebase/firestore";
import { useRouter } from "next/router";
import { useAuthState } from "react-firebase-hooks/auth";
import { useAtom, useSetAtom } from "jotai";
import { authModalState } from "../atoms/authModalAtom";
import {
  Community,
  CommunitySnippet,
  communityState,
  defaultCommunity,
} from "../atoms/communitiesAtom";
import { auth, firestore } from "../firebase/clientApp";
import { getMySnippets } from "../helpers/firestore";

// Add ssrCommunityData near end as small optimization
const useCommunityData = (ssrCommunityData?: boolean) => {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const [communityStateValue, setCommunityStateValue] =
    useAtom(communityState);
  const setAuthModalState = useSetAtom(authModalState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getSnippets = async () => {
    setLoading(true);
    try {
      const snippets = await getMySnippets(user?.uid!);
      setCommunityStateValue((prev) => ({
        ...prev,
        mySnippets: snippets as CommunitySnippet[],
        initSnippetsFetched: true,
      }));
      setLoading(false);
    } catch (error: any) {
      console.error("Error getting user snippets", error);
      setError(error.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!user) {
      // Don't leak the previous user's memberships after logout
      setCommunityStateValue((prev) => ({
        ...prev,
        mySnippets: [],
        initSnippetsFetched: false,
      }));
      return;
    }
    if (communityStateValue.mySnippets.length) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- shared community state follows the signed-in user
    getSnippets();
  }, [user]);



  const getCommunityData = async (communityId: string) => {
    // setLoading(true);

    try {
      const communityDocRef = doc(
        firestore,
        "communities",
        communityId as string
      );
      const communityDoc = await getDoc(communityDocRef);
      // setCommunityStateValue((prev) => ({
      //   ...prev,
      //   visitedCommunities: {
      //     ...prev.visitedCommunities,
      //     [communityId as string]: {
      //       id: communityDoc.id,
      //       ...communityDoc.data(),
      //     } as Community,
      //   },
      // }));
      setCommunityStateValue((prev) => ({
        ...prev,
        currentCommunity: {
          id: communityDoc.id,
          ...communityDoc.data(),
        } as Community,
      }));
    } catch (error: any) {
      console.error("getCommunityData error", error.message);
    }
    setLoading(false);
  };

  const onJoinLeaveCommunity = (community: Community, isJoined?: boolean) => {

    if (!user) {
      setAuthModalState({ open: true, view: "login" });
      return;
    }

    setLoading(true);
    if (isJoined) {
      leaveCommunity(community.id);
      return;
    }
    joinCommunity(community);
  };

  const adjustMemberCount = (communityId: string, delta: number) => {
    setCommunityStateValue((prev) =>
      prev.currentCommunity.id === communityId
        ? {
            ...prev,
            currentCommunity: {
              ...prev.currentCommunity,
              numberOfMembers: prev.currentCommunity.numberOfMembers + delta,
            },
          }
        : prev
    );
  };

  // Transactions make the member count change only when the snippet
  // actually changes, so a stale "Join"/"Joined" button can't skew it.
  const joinCommunity = async (community: Community) => {
    try {
      const snippetRef = doc(
        firestore,
        `users/${user?.uid}/communitySnippets`,
        community.id
      );
      const newSnippet: CommunitySnippet = {
        communityId: community.id,
        imageURL: community.imageURL || "",
      };

      const joined = await runTransaction(firestore, async (transaction) => {
        const snippetDoc = await transaction.get(snippetRef);
        if (snippetDoc.exists()) return false;

        transaction.set(snippetRef, newSnippet);
        transaction.update(doc(firestore, "communities", community.id), {
          numberOfMembers: increment(1),
        });
        return true;
      });

      setCommunityStateValue((prev) => ({
        ...prev,
        mySnippets: [
          ...prev.mySnippets.filter(
            (item) => item.communityId !== community.id
          ),
          newSnippet,
        ],
      }));
      if (joined) adjustMemberCount(community.id, 1);
    } catch (error) {
      console.error("joinCommunity error", error);
    }
    setLoading(false);
  };

  const leaveCommunity = async (communityId: string) => {
    try {
      const snippetRef = doc(
        firestore,
        `users/${user?.uid}/communitySnippets/${communityId}`
      );

      const left = await runTransaction(firestore, async (transaction) => {
        const snippetDoc = await transaction.get(snippetRef);
        if (!snippetDoc.exists()) return false;

        transaction.delete(snippetRef);
        transaction.update(doc(firestore, "communities", communityId), {
          numberOfMembers: increment(-1),
        });
        return true;
      });

      setCommunityStateValue((prev) => ({
        ...prev,
        mySnippets: prev.mySnippets.filter(
          (item) => item.communityId !== communityId
        ),
      }));
      if (left) adjustMemberCount(communityId, -1);
    } catch (error) {
      console.error("leaveCommunity error", error);
    }
    setLoading(false);
  };

  // useEffect(() => {
  //   if (ssrCommunityData) return;
  //   const { community } = router.query;
  //   if (community) {
  //     const communityData =
  //       communityStateValue.visitedCommunities[community as string];
  //     if (!communityData) {
  //       getCommunityData(community as string);
  //       return;
  //     }
  //   }
  // }, [router.query]);

  useEffect(() => {
    // if (ssrCommunityData) return;
    const { community } = router.query;
    if (community) {
      const communityData = communityStateValue.currentCommunity;

      if (!communityData.id) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- shared community state follows the route
        getCommunityData(community as string);
        return;
      }
   
    } else {
      /**
       * FOR NEW LOGIC OF NOT USING visitedCommunities
       */
      setCommunityStateValue((prev) => ({
        ...prev,
        currentCommunity: defaultCommunity,
      }));
    }
  }, [router.query, communityStateValue.currentCommunity]);

  // console.log("LOL", communityStateValue);

  return {
    communityStateValue,
    onJoinLeaveCommunity,
    loading,
    setLoading,
    error,
  };
};

export default useCommunityData;
