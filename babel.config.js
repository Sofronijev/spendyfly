module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      [
        "module-resolver",
        {
          root: ["./"],
          extensions: [".ios.js", ".android.js", ".js", ".json", ".ts", ".tsx"],
          alias: {
            components: "./app/components",
            constants: "./app/constants",
            modules: "./app/modules",
            navigation: "./app/navigation",
          },
        },
      ],
      ["inline-import", { extensions: [".sql"] }],
      "react-native-reanimated/plugin",
    ],
  };
};
