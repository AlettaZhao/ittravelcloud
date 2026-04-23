module.exports = {
  apps: [
    {
      name: "ittravel",
      script: "./server.js",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
};
