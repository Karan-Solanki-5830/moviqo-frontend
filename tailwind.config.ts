import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "gradient-conic":
                    "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
            },
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                deadpool: {
                    black: "#0a0a0a",
                    charcoal: "#121212",
                    red: "#D21F3C",
                    crimson: "#991B1B",
                    glow: "#FF4D4D",
                    text: "#F5F5F5",
                    muted: "#9CA3AF",
                },
            },
        },
    },
    plugins: [],
};
export default config;
