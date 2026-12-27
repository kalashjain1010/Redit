import React, { FC, PropsWithChildren } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../../firebase/clientApp";
import Navbar from "../Navbar";
import AuthModal from "../Modal/Auth";
import { Box } from "@chakra-ui/react";


const Layout: React.FC <PropsWithChildren> = ({children}) => {
  

  return (
    <>
      
      <Navbar/>
      {process.env.NEXT_PUBLIC_THREADLY_DEMO === "1" ? (
        <Box bg="brand.100" px={4} py={2} fontSize="sm" textAlign="center">
          Demo stays in this browser. Sign in with any email.
        </Box>
      ) : null}
      <Box as="main" paddingTop="56px">

      {children}
      </Box>
    </>
  );
};

export default Layout;
