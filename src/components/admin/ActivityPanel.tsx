import { useState } from "react";
import { Check, Info, X, Undo2 } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { api, dateLabel } from "./client";
export type Activity = {
  id: number;
  actor: string;
  action: string;
  target: string;
  createdAt: string;
};
type Detail = Activity & { before: unknown; after: unknown; canUndo: boolean; undone: boolean };
function differences(
  before: unknown,
  after: unknown,
  path = "",
): { path: string; before: unknown; after: unknown }[] {
  if (JSON.stringify(before) === JSON.stringify(after)) return [];
  if (before && after && typeof before === "object" && typeof after === "object") {
    const a = before as Record<string, unknown>,
      b = after as Record<string, unknown>;
    return [...new Set([...Object.keys(a), ...Object.keys(b)])]
      .filter((k) => k !== "publishedAt")
      .flatMap((k) => differences(a[k], b[k], path ? `${path} › ${k}` : k));
  }
  return [{ path, before, after }];
}
const display = (value: unknown) =>
  value === undefined
    ? "Not set"
    : value === null
      ? "Not published"
      : typeof value === "string"
        ? value
        : JSON.stringify(value, null, 2);
export function ActivityPanel({
  activity,
  refresh,
}: {
  activity: Activity[];
  refresh: () => Promise<void>;
}) {
  const [all, setAll] = useState<Activity[] | null>(null),
    [detail, setDetail] = useState<Detail | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [more, setMore] = useState(false),
    [confirm, setConfirm] = useState(false);
  async function inspect(id: number) {
    setError("");
    setConfirm(false);
    try {
      setDetail(await api<Detail>(`activity/${id}`));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function loadAll(append = false) {
    setBusy(true);
    setError("");
    try {
      const rows = await api<Activity[]>(
        `activity${append && all?.length ? `?before=${all[all.length - 1].id}` : ""}`,
      );
      setAll(append ? [...(all || []), ...rows] : rows);
      setMore(rows.length === 50);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function rows(items: Activity[]) {
    return items.map((a) => (
      <div className="cms-activity-row" key={a.id}>
        <span className="cms-activity-icon">
          <Check size={16} />
        </span>
        <div>
          <strong>{a.action}</strong>
          <small>
            {a.target} · {a.actor}
          </small>
        </div>
        <time>{dateLabel(a.createdAt)}</time>
        <button
          className="cms-icon-button"
          aria-label={`Details for ${a.action} ${a.id}`}
          title="Activity details"
          onClick={() => void inspect(a.id)}
        >
          <Info size={18} />
        </button>
      </div>
    ));
  }
  return (
    <>
      <section className="cms-panel cms-activity">
        <div className="cms-section-heading">
          <div>
            <h3>Latest activity</h3>
            <p>The latest 10 updates to your studio.</p>
          </div>
          <button className="cms-button secondary" disabled={busy} onClick={() => void loadAll()}>
            Show all activities
          </button>
        </div>
        {activity.length ? (
          rows(activity.slice(0, 10))
        ) : (
          <p className="cms-empty compact">Your first update will appear here.</p>
        )}
        {error && !detail && (
          <p role="alert" className="cms-error">
            {error}
          </p>
        )}
      </section>
      <Dialog.Root
        open={all !== null}
        onOpenChange={(open) => {
          if (!open) setAll(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="cms-dialog-overlay" />
          <Dialog.Content className="cms-app cms-dialog cms-activity-dialog">
            <div className="cms-section-heading">
              <div>
                <Dialog.Title>All activities</Dialog.Title>
                <Dialog.Description>
                  Newest first. Open an entry to inspect its details.
                </Dialog.Description>
              </div>
              <Dialog.Close className="cms-icon-button" aria-label="Close all activities">
                <X />
              </Dialog.Close>
            </div>
            {rows(all || [])}
            {!all?.length && <p>No activity yet.</p>}
            {more && (
              <button
                className="cms-button secondary"
                disabled={busy}
                onClick={() => void loadAll(true)}
              >
                {busy ? "Loading…" : "Load more activities"}
              </button>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root
        open={detail !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDetail(null);
            setError("");
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="cms-dialog-overlay" />
          <Dialog.Content className="cms-app cms-dialog cms-activity-dialog">
            <div className="cms-section-heading">
              <div>
                <Dialog.Title>Activity details</Dialog.Title>
                <Dialog.Description>
                  {detail?.action} · {detail?.target}
                </Dialog.Description>
              </div>
              <Dialog.Close className="cms-icon-button" aria-label="Close activity details">
                <X />
              </Dialog.Close>
            </div>
            <p>
              <strong>Changed by:</strong> {detail?.actor}
              <br />
              <strong>When:</strong>{" "}
              {detail &&
                new Date(
                  detail.createdAt.replace(" ", "T") + (detail.createdAt.endsWith("Z") ? "" : "Z"),
                ).toLocaleString(undefined, { dateStyle: "full", timeStyle: "long" })}
            </p>
            {detail?.before ? (
              <div className="cms-change-list">
                {differences(detail.before, detail.after).length ? (
                  differences(detail.before, detail.after).map((change, i) => (
                    <section className="cms-change" key={i}>
                      <h4>{change.path}</h4>
                      <div className="cms-change-values">
                        <div>
                          <strong>Before</strong>
                          <pre>{display(change.before)}</pre>
                        </div>
                        <div>
                          <strong>After</strong>
                          <pre>{display(change.after)}</pre>
                        </div>
                      </div>
                    </section>
                  ))
                ) : (
                  <p>No content values changed.</p>
                )}
              </div>
            ) : (
              <p>
                Before-and-after content details were not recorded for this activity. Sign-ins and
                account actions cannot be undone here.
              </p>
            )}
            {!!detail?.before && (
              <p>
                {detail.undone
                  ? "This change has already been undone."
                  : detail.canUndo
                    ? "Undo restores the draft and live content to their state before this change."
                    : "Undo is unavailable because newer edits exist. Review revision history in the content editor."}
              </p>
            )}
            {error && (
              <p role="alert" className="cms-error">
                {error}
              </p>
            )}
            {detail?.canUndo && (
              <div className="cms-dialog-actions">
                {confirm ? (
                  <>
                    <span>Restore the previous content?</span>
                    <button className="cms-button secondary" onClick={() => setConfirm(false)}>
                      Cancel
                    </button>
                    <button
                      className="cms-button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        setError("");
                        try {
                          await api(`activity/${detail.id}/undo`, { method: "POST" });
                          await refresh();
                          await inspect(detail.id);
                          if (all) await loadAll();
                        } catch (e) {
                          setError((e as Error).message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {busy ? "Restoring…" : "Confirm undo"}
                    </button>
                  </>
                ) : (
                  <button className="cms-button secondary" onClick={() => setConfirm(true)}>
                    <Undo2 size={16} />
                    Undo this change
                  </button>
                )}
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
