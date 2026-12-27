import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import type { GetServerSidePropsContext, NextPage } from "next";
import { useAuthState } from "react-firebase-hooks/auth";
import { useAtom } from "jotai";
import safeJsonStringify from "safe-json-stringify";
import { Community, communityState } from "../../../atoms/communitiesAtom";
import About from "../../../components/Community/About";
import CommunityNotFound from "../../../components/Community/CommunityNotFound";
import CreatePostLink from "../../../components/Community/CreatePostLink";
import Header from "../../../components/Community/Header";
import PageContentLayout from "../../../components/Layout/PageContent";
import Posts from "../../../components/Post/Posts";
import { auth, firestore } from "../../../firebase/clientApp";

interface CommunityPageProps {
  communityData: Community | { id: string } | "";
}

const CommunityPage: NextPage<CommunityPageProps> = ({ communityData }) => {
  const [user, loadingUser] = useAuthState(auth);

  const [communityStateValue, setCommunityStateValue] =
    useAtom(communityState);

  // useEffect(() => {
  //   // First time the user has navigated to this community page during session - add to cache
  //   const firstSessionVisit =
  //     !communityStateValue.visitedCommunities[communityData.id!];

  //   if (firstSessionVisit) {
  //     setCommunityStateValue((prev) => ({
  //       ...prev,
  //       visitedCommunities: {
  //         ...prev.visitedCommunities,
  //         [communityData.id!]: communityData,
  //       },
  //     }));
  //   }
  // }, [communityData]);

  const [demoCommunity, setDemoCommunity] = useState<Community | { id: string } | "">(
    communityData
  );

  useEffect(() => {
    // Demo store lives in the browser, so the server render only knows the id.
    if (
      process.env.NEXT_PUBLIC_THREADLY_DEMO === "1" &&
      typeof communityData === "object" &&
      communityData.id &&
      !("creatorId" in communityData)
    ) {
      getDoc(doc(firestore, "communities", communityData.id)).then((snap) => {
        setDemoCommunity(
          snap.exists() ? ({ id: snap.id, ...snap.data() } as Community) : ""
        );
      });
      return;
    }
    setDemoCommunity(communityData);
  }, [communityData]);

  const community =
    demoCommunity && typeof demoCommunity === "object" && "creatorId" in demoCommunity
      ? demoCommunity
      : null;

  useEffect(() => {
    if (!community) return;
    setCommunityStateValue((prev) => ({
      ...prev,
      currentCommunity: community,
    }));
  }, [community]);

  // Community was not found in the database
  if (demoCommunity === "") {
    return <CommunityNotFound />;
  }
  if (!community) {
    return null;
  }

  return (
    <>
      <Header communityData={community} />
      <PageContentLayout>
        {/* Left Content */}
        <>
          <CreatePostLink />
          <Posts
            communityData={community}
            userId={user?.uid}
            loadingUser={loadingUser}
          />
        </>
        {/* Right Content */}
        <>
          <About
            communityData={
              communityStateValue.currentCommunity?.id === community.id
                ? communityStateValue.currentCommunity
                : community
            }
          />
        </>
      </PageContentLayout>
    </>
  );
};

export default CommunityPage;

export async function getServerSideProps(context: GetServerSidePropsContext) {

  try {
    const communityDocRef = doc(
      firestore,
      "communities",
      context.query.community as string
    );
    const communityDoc = await getDoc(communityDocRef);
    return {
      props: {
        communityData:
          process.env.NEXT_PUBLIC_THREADLY_DEMO === "1"
            ? { id: context.query.community as string }
            : communityDoc.exists()
          ? JSON.parse(
              safeJsonStringify({ id: communityDoc.id, ...communityDoc.data() }) // needed for dates
            )
          : "",
      },
    };
  } catch (error) {
    console.error("getServerSideProps error - [community]", error);
    return { props: { communityData: "" } };
  }
}
