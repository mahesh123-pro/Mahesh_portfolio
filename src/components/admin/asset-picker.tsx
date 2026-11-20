"use client";
import { useEffect, useState } from "react";
import { api, message } from "./api";
export type Asset = {
  id: string;
  filename: string;
  alt: string;
  mime: string;
  size: number;
  width?: number;
  height?: number;
};
export function AssetPicker({
  value,
  onChange,
  pdf = false,
}: {
  value: string;
  onChange: (value: string) => void;
  pdf?: boolean;
}) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    api<{ items: Asset[]; total: number }>(`/api/admin/media?page=${page}`)
      .then((d) => {
        if (current) {
          setAssets((a) => (page === 1 ? d.items : [...a, ...d.items]));
          setTotal(d.total);
        }
      })
      .catch((e) => {
        if (current) setError(message(e));
      });
    return () => {
      current = false;
    };
  }, [page]);
  return (
    <div className="asset-picker">
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">No file selected</option>
        {value && !assets.some((a) => a.id === value) && (
          <option value={value}>Selected asset ({value})</option>
        )}
        {assets
          .filter((a) => !pdf || a.mime === "application/pdf")
          .map((a) => (
            <option value={a.id} key={a.id}>
              {a.filename}
            </option>
          ))}
      </select>
      {value && (
        <a
          href={`/api/media/${value}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View
        </a>
      )}
      {assets.length < total && (
        <button
          type="button"
          className="text-button"
          onClick={() => setPage(page + 1)}
        >
          Load more files
        </button>
      )}
      <small>
        <a href="/admin/media" target="_blank">
          Upload a file ↗
        </a>
      </small>
      <span className="field-error">{error}</span>
    </div>
  );
}
