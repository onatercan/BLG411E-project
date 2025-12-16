import React, {useState} from "react";
import CustomizationEditor from "./CustomizationEditor";
import ObjectViewerWrapper from "./ObjectViewerWrapper";
import { CustomizationConfig } from "./ConfigType";

export default function ObjectCustomizer({name}: {name: string}) 
{
    const [config, setConfig] = useState<CustomizationConfig>({type: "none", partName: "", value: ""});

    return (
        <div style={{ width: "100%", height: "100%" }}>
            <ObjectViewerWrapper modelName={name} config={config}/>
            <CustomizationEditor paletteName={name} config={config} onChange={setConfig} />
        </div>
    );
}