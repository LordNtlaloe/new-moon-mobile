import * as Clipboard from "expo-clipboard";
import Toast from "react-native-root-toast";

export const copySlug = async (slug: string) => {
    if (slug) {
        await Clipboard.setStringAsync(formatSlug(slug));

        Toast.show("Copied Session ID to Clipboard", {
            duration: Toast.durations.LONG,
            position: Toast.positions.CENTER,
            shadow: true
        });
    }
}

export const formatSlug = (slug: string) => {
    if (!slug) return ""

    return slug.split("-").map((word: string) => word.charAt(0).toUpperCase() + word.slice(1)).join();
}

export const inverseFormatSlug = (title: string) => {
    if (!title) return "";

    return title.split(" ").map((word: string) => word.charAt(0).toLowerCase() + word.slice(1).toLowerCase()).join()
}

