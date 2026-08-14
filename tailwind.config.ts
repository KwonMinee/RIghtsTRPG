import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#241B3D",
        ink2: "#4B3B6B",
        cream: "#FDF7E4",
        creamDark: "#FBF0CE",
        skyblue: "#C9D6F6",
        lilac: "#DCD2F7",
        pastelYellow: "#F6E7A3",
        pastelPink: "#F6AEC9",
        pastelMint: "#A8EBCE",
        lavender: "#B9AEE0",
        nightPurple: "#241B42",
        nightPurple2: "#160F2B",
      },
      fontFamily: {
        pixel: ["var(--font-jua)", "sans-serif"],
        body: ["var(--font-noto)", "sans-serif"],
      },
      boxShadow: {
        pixel: "4px 4px 0 0 #241B3D",
        "pixel-sm": "3px 3px 0 0 #241B3D",
        "pixel-lg": "6px 6px 0 0 #241B3D",
      },
      borderRadius: {
        pixel: "10px",
      },
    },
  },
  plugins: [],
};
export default config;
