// This type defines the single configuration for customizing 3D objects
// It does not represent the state of the entire customization
// It is just for passing single customization changes
export type CustomizationConfig = {
        type: "none" | "color" | "texture" | "sticker";
        partName: string,
        value: string;
    };