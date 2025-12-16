import React, { useState } from "react";
import CustomizationEditor from "./CustomizationEditor";
import ObjectViewerWrapper from "./ObjectViewerWrapper";
import { CustomizationConfig } from "./ConfigType";

export default function ObjectCustomizer({
    name,
    autoRotate,
    autoRotateSpeed
}: {
    name: string,
    autoRotate?: boolean,
    autoRotateSpeed?: number
}) {
    const [config, setConfig] = useState<CustomizationConfig>({ type: "none", partName: "", value: "" });

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
            <div style={{ flex: 1, minHeight: 0 }}>
                <ObjectViewerWrapper modelName={name} config={config} autoRotate={autoRotate} autoRotateSpeed={autoRotateSpeed} />
            </div>
            <CustomizationEditor paletteName={name} config={config} onChange={setConfig} />
        </div>
    );
}