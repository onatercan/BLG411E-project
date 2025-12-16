"use client";

import ObjectCustomizer from "@/components/object-customizer/ObjectCustomizer";

export default function Page() {
    return (
        <div style={{ width: "80vw", height: "80vh", margin: "5vh" }}>
            <ObjectCustomizer name="demo_shoe" />
        </div>
    );
}
