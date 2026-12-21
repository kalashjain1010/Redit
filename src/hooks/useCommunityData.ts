import { useEffect, useState } from "react";
import { doc, getDoc, increment, runTransaction } from "firebase/firestore";
import { useRouter } from "next/router";
import { useAuthState } from "react-firebase-hooks/auth";
import { useRecoilState, useSetRecoilState } from "recoil";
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
    useRecoilState(communityState);
  const setAuthModalState = useSetRecoilState(authModalState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

    getSnippets();
  }, [user]);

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
      console.log("Error getting user snippets", error);
      setError(error.message);
    }
    setLoading(false);
  };

  const getCommunityData = async (communityId: string) => {
    // setLoading(true);
    console.log("GETTING COMMUNITY DATA");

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
      console.log("getCommunityData error", error.message);
    }
    setLoading(false);
  };

  const onJoinLeaveCommunity = (community: Community, isJoined?: boolean) => {
    console.log("ON JOIN LEAVE", community.id);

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
      console.log("joinCommunity error", error);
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
      console.log("leaveCommunity error", error);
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
