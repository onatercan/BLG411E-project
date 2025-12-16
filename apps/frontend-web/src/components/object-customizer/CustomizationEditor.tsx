import React, { useState, useEffect, ReactNode } from "react";
import { CustomizationConfig } from "./ConfigType";

export type SectionConfig = {
  type: "color" | "texture" | "sticker";
  label: string;
  options: string[];
};

export type SectionsMap = Record<string, SectionConfig>;

export default function CustomizationEditor({
  paletteName,
  configs,
  onChange,
}: {
  paletteName: string;
  configs: CustomizationConfig[];
  onChange: (configs: CustomizationConfig[]) => void;
}) {
  const [sections, setSections] = useState<SectionsMap | null>(null);
  const [activeSectionName, setActiveSection] = useState<string | null>(null);

  // keep selection PER SECTION
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

  const [customSticker, setCustomSticker] = useState<string | null>(null);
  const [stickerSize, setStickerSize] = useState<number>(1);

  // --- load palette ---
  useEffect(() => {
    let cancelled = false;

    fetch(`/palettes/${paletteName}.json`)
      .then((r) => {
        if (!r.ok) throw new Error("Palette not found at " + r.url);
        return r.json();
      })
      .then((data: SectionsMap) => {
        if (!cancelled) setSections(data);
      })
      .catch((err) => {
        console.error(err);
        setSections(null);
      });

    return () => {
      cancelled = true;
    };
  }, [paletteName]);

  // --- initialize selections + call update for each section ---
  useEffect(() => {
    if (!sections) return;

    const initial: Record<string, string> = {};

    const newConfigs: CustomizationConfig[] = [];
    Object.entries(sections).forEach(([name, section]) => {
      if (!section.options.length) return;

      const first = section.options[0];
      initial[name] = first;

      newConfigs.push({
        partName: name,
        type: section.type,
        value: first,
      });
      
    });

    onChange(newConfigs);

    setSelectedOptions(initial);
    setActiveSection(Object.keys(sections)[0] ?? null);
  }, [sections]);

  // --- cleanup blob urls ---
  useEffect(() => {
    return () => {
      if (customSticker?.startsWith("blob:")) {
        try {
          URL.revokeObjectURL(customSticker);
        } catch {}
      }
    };
  }, [customSticker]);

  if (!sections || !activeSectionName) {
    return <div>Customization Options are Loading...</div>;
  }

  const sectionEntries = Object.entries(sections);
  const activeSection = sections[activeSectionName];

  const updateModel = (section: string, option: string): void => {
    onChange([{
      partName: section,
      type: sections[section].type,
      value: option,
    }]);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (customSticker?.startsWith("blob:")) {
      try {
        URL.revokeObjectURL(customSticker);
      } catch {}
    }

    const url = URL.createObjectURL(file);
    setCustomSticker(url);

    setSelectedOptions((prev) => ({
      ...prev,
      [activeSectionName]: url,
    }));

    updateModel(activeSectionName, url);
  };

  type OptionBoxProps = {
    isSelected: boolean;
    onClick: () => void;
    children: ReactNode;
  };

  const OptionBox = ({ isSelected, onClick, children }: OptionBoxProps) => (
    <div
      onClick={onClick}
      className={`w-24 h-24 min-w-[48px] cursor-pointer p-1 transition-all duration-150 flex items-center justify-center ${
        isSelected
          ? "border-2 border-white"
          : "border border-white/60 hover:border-white"
      }`}
    >
      <div className={`w-full h-full p-1 ${isSelected ? "bg-white" : "bg-black"}`}>
        {children}
      </div>
    </div>
  );

  return (
    <div className="w-full p-4 text-sm text-white bg-black select-none border border-white/20">
      <div className="flex gap-6 pb-2 mb-4 border-b border-white">
        {sectionEntries.map(([name, section]) => (
          <div
            key={name}
            onClick={() => setActiveSection(name)}
            className={`cursor-pointer pb-1 transition-all duration-150 ${
              activeSectionName === name
                ? "border-b-2 border-white px-2"
                : "border-b-2 border-transparent hover:border-white"
            }`}
          >
            {section.label}
          </div>
        ))}
      </div>

      <div className="flex gap-3 overflow-x-auto items-start">
        {activeSection.type === "color" &&
          activeSection.options.map((c) => (
            <OptionBox
              key={c}
              isSelected={selectedOptions[activeSectionName] === c}
              onClick={() => {
                setSelectedOptions((prev) => ({
                  ...prev,
                  [activeSectionName]: c,
                }));
                updateModel(activeSectionName, c);
              }}
            >
              <div className="w-full h-full" style={{ background: c }} />
            </OptionBox>
          ))}

        {activeSection.type === "texture" &&
          activeSection.options.map((t) => (
            <OptionBox
              key={t}
              isSelected={selectedOptions[activeSectionName] === t}
              onClick={() => {
                setSelectedOptions((prev) => ({
                  ...prev,
                  [activeSectionName]: t,
                }));
                updateModel(activeSectionName, t);
              }}
            >
              <img src={t} alt="texture" className="w-full h-full object-cover" />
            </OptionBox>
          ))}

        {activeSection.type === "sticker" && (
          <>
            {activeSection.options.map((s) => (
              <OptionBox
                key={s}
                isSelected={selectedOptions[activeSectionName] === s}
                onClick={() => {
                  setSelectedOptions((prev) => ({
                    ...prev,
                    [activeSectionName]: s,
                  }));
                  updateModel(activeSectionName, s);
                }}
              >
                <img src={s} alt="sticker" className="w-full h-full object-cover" />
              </OptionBox>
            ))}

            <div className="w-24 h-24 min-w-[96px]">
              <label className="w-full h-full block">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                />
                <div className="w-full h-full cursor-pointer p-2 border border-dashed border-white text-xs flex items-center justify-center hover:bg-white/5 transition-all duration-150">
                  Upload
                </div>
              </label>
            </div>

            {customSticker && (
              <OptionBox
                isSelected={selectedOptions[activeSectionName] === customSticker}
                onClick={() => {
                  setSelectedOptions((prev) => ({
                    ...prev,
                    [activeSectionName]: customSticker,
                  }));
                  updateModel(activeSectionName, customSticker);
                }}
              >
                <img
                  src={customSticker}
                  alt="custom"
                  className="w-full h-full object-cover"
                />
              </OptionBox>
            )}
          </>
        )}
      </div>

      {/*activeSection.type === "sticker" && (
        <div className="mt-4 flex flex-col gap-2">
          <input
            type="range"
            min="0.5"
            max="3"
            step="0.1"
            value={stickerSize}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              setStickerSize(v);
              if (selectedOption) updateModel("sticker", selectedOption);
            }}
            className="w-40"
          />
          <div className="text-xs text-white/70">Size: {stickerSize}x</div>
        </div>
      )*/}
    </div>
  );
}