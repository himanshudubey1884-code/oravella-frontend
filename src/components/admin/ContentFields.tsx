import { useId, useState } from "react";
import { Plus, Trash2, ChevronUp, ChevronDown, ImagePlus, GripVertical } from "lucide-react";
import type { Json, ContentBlock } from "@/cms/types";
import { assetUrl, label } from "./client";

export function ContentFields({
  value,
  onChange,
  name = "",
  pickMedia,
}: {
  value: Json;
  onChange: (value: Json) => void;
  name?: string;
  pickMedia: (callback: (url: string, alt: string) => void) => void;
}) {
  const id = useId();
  const [collapsed, setCollapsed] = useState(false);
  if (Array.isArray(value)) {
    const blocks = name === "blocks";
    const move = (from: number, to: number) => {
      const next = [...value];
      [next[from], next[to]] = [next[to], next[from]];
      onChange(next);
    };
    const add = () => {
      const block: ContentBlock = {
        id: crypto.randomUUID(),
        type: "text",
        title: "New section",
        body: "",
        image: "",
        alt: "",
        link: "",
        linkLabel: "",
        enabled: true,
      };
      const entry = blocks ? block : value.length ? structuredClone(value[value.length - 1]) : "";
      if (entry && typeof entry === "object" && !Array.isArray(entry) && "id" in entry)
        entry.id = crypto.randomUUID();
      onChange([...value, entry as Json]);
    };
    return (
      <div className="cms-array">
        <div className="cms-array-heading">
          <div>
            <h3>{label(name) || "Items"}</h3>
            <p>
              {value.length} {value.length === 1 ? "item" : "items"} · ordered as displayed on your
              site
            </p>
          </div>
          <button type="button" className="cms-button secondary" onClick={add}>
            <Plus size={15} /> Add {blocks ? "section" : "item"}
          </button>
        </div>
        {value.length === 0 && (
          <div className="cms-empty compact">
            <ImagePlus />
            <h3>Room for something new</h3>
            <p>Add a text section, image, or image with text to this page.</p>
            <button type="button" className="cms-button" onClick={add}>
              <Plus size={16} /> Add your first section
            </button>
          </div>
        )}
        {value.map((item, index) => (
          <details className="cms-item" key={index} open={value.length <= 3 || undefined}>
            <summary>
              <GripVertical size={16} />
              <span className="cms-item-number">{String(index + 1).padStart(2, "0")}</span>
              <strong>
                {typeof item === "object" && item
                  ? String(
                      (item as Record<string, Json>).title ||
                        (item as Record<string, Json>).name ||
                        (item as Record<string, Json>).author ||
                        (item as Record<string, Json>).label ||
                        `Item ${index + 1}`,
                    )
                  : String(item).startsWith("asset:")
                    ? "Image " + (index + 1)
                    : String(item).slice(0, 60)}
              </strong>
              <span className="cms-item-actions">
                <button
                  type="button"
                  title="Move up"
                  aria-label={`Move item ${index + 1} up`}
                  disabled={index === 0}
                  onClick={(e) => {
                    e.preventDefault();
                    move(index, index - 1);
                  }}
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  type="button"
                  title="Move down"
                  aria-label={`Move item ${index + 1} down`}
                  disabled={index === value.length - 1}
                  onClick={(e) => {
                    e.preventDefault();
                    move(index, index + 1);
                  }}
                >
                  <ChevronDown size={16} />
                </button>
                <button
                  type="button"
                  aria-label={`Delete item ${index + 1}`}
                  disabled={!blocks && value.length === 1}
                  onClick={(e) => {
                    e.preventDefault();
                    if (confirm("Remove this item from the draft?"))
                      onChange(value.filter((_, i) => i !== index));
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </span>
            </summary>
            <div className="cms-item-body">
              <ContentFields
                value={item}
                name={blocks ? "section" : ""}
                onChange={(next) => onChange(value.map((v, i) => (i === index ? next : v)))}
                pickMedia={pickMedia}
              />
            </div>
          </details>
        ))}
      </div>
    );
  }
  if (value !== null && typeof value === "object")
    return (
      <div className="cms-fields">
        {Object.entries(value)
          .filter(([key]) => key !== "id")
          .map(([key, v]) => (
            <ContentFields
              key={key}
              name={key}
              value={v}
              onChange={(next) => onChange({ ...value, [key]: next })}
              pickMedia={pickMedia}
            />
          ))}
      </div>
    );
  const title = /^(text|title|subtitle|eyebrow|description|label|alt)\d+$/.test(name)
    ? typeof value === "string"
      ? value.trim().slice(0, 65)
      : label(name)
    : label(name);
  if (typeof value === "boolean")
    return (
      <label className="cms-toggle">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        <span>{title}</span>
      </label>
    );
  if (typeof value === "number")
    return (
      <div className="cms-field">
        <label htmlFor={id}>{title}</label>
        <input
          id={id}
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </div>
    );
  const text = String(value ?? "");
  if (name === "type")
    return (
      <div className="cms-field">
        <label htmlFor={id}>Section / media type</label>
        <select id={id} value={text} onChange={(e) => onChange(e.target.value)}>
          {["text", "image", "split", "video"].map((v) => (
            <option key={v} value={v}>
              {v === "split" ? "Image + text" : label(v)}
            </option>
          ))}
        </select>
      </div>
    );
  const image =
    /^(image|src|poster|cover|before|after|logo|banner)/i.test(name) ||
    text.startsWith("asset:") ||
    text.startsWith("/api/cms/media/");
  if (image) {
    const url = assetUrl(text);
    return (
      <div className="cms-field cms-image-field">
        <label htmlFor={id}>{title || "Image"}</label>
        <div className="cms-image-input">
          {url ? (
            /\.(mp4|mov)(\?|$)/i.test(url) ? (
              <video src={url} muted preload="metadata" />
            ) : (
              <img src={url} alt={title || "Selected image"} loading="lazy" />
            )
          ) : (
            <div className="cms-image-placeholder">
              <ImagePlus size={26} />
            </div>
          )}
          <div>
            <button
              type="button"
              className="cms-button secondary"
              onClick={() => pickMedia((url) => onChange(url))}
            >
              <ImagePlus size={16} /> Choose image
            </button>
            <button type="button" className="cms-link" onClick={() => setCollapsed(!collapsed)}>
              {collapsed ? "Hide" : "Edit"} source URL
            </button>
            <p>Upload a new image or choose from your library.</p>
          </div>
        </div>
        {collapsed && (
          <input
            id={id}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://…"
          />
        )}
      </div>
    );
  }
  return (
    <div className="cms-field">
      <label htmlFor={id}>{title || "Text"}</label>
      {text.length > 100 || /body|description|quote|message|bio/i.test(name) ? (
        <textarea
          id={id}
          rows={Math.min(7, Math.max(3, Math.ceil(text.length / 90)))}
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input id={id} value={text} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}
