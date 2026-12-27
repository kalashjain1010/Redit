const path = require("path");

const demo = process.env.NEXT_PUBLIC_THREADLY_DEMO === "1";
const alias = demo
  ? {
      "firebase/app": "./src/demo/app.js",
      "firebase/auth": "./src/demo/auth.js",
      "firebase/firestore": "./src/demo/firestore.js",
      "firebase/storage": "./src/demo/storage.js",
    }
  : {};

/** @type {import('next').NextConfig} */
module.exports = {
  webpack: (config) => {
    config.resolve.alias = { ...config.resolve.alias, ...alias };
    return config;
  },
  turbopack: {
    resolveAlias: alias,
  },
};
