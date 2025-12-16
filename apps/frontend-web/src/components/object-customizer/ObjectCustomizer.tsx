import React, {useState} from "react";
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
    autoRotateSpeed?: number}) 
{
    const [config, setConfig] = useState<CustomizationConfig>({type: "none", partName: "", value: ""});

    return (
        <div style={{ width: "100%", height: "100%" }}>
            <ObjectViewerWrapper modelName={name} config={config} autoRotate={autoRotate} autoRotateSpeed={autoRotateSpeed} />
            <CustomizationEditor paletteName={name} config={config} onChange={setConfig} />
        </div>
    );
}