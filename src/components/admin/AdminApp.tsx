import { useCallback, useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  Files,
  Images,
  Settings,
  LogOut,
  ArrowUpRight,
  Search,
  Plus,
  ArrowLeft,
  Check,
  Clock3,
  Upload,
  X,
  History,
  Save,
  Send,
  Users,
  MessageSquare,
  ChevronRight,
  ShieldCheck,
  Menu,
  Sparkles,
  ImagePlus,
  Trash2,
  Eye,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import type { AdminUser, CmsDocument, Json, MediaItem } from "@/cms/types";
import { api, assetUrl, dateLabel, setCsrf } from "./client";
import { FooterEditor } from "./FooterEditor";
import { ContentFields } from "./ContentFields";
import "./admin.css";
import { useSiteData } from "@/cms/site-data";
import { ActivityPanel } from "./ActivityPanel";

type Activity = { id: number; actor: string; action: string; target: string; createdAt: string };
type Inquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  date: string;
  time: string;
  message: string;
  status: string;
  createdAt: string;
};
type Revision = { id: number; data: Json; actor: string; action: string; createdAt: string };
const nav = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "pages", label: "Pages & content", icon: Files },
  { id: "footer", label: "Footer & socials", icon: Settings },
  { id: "media", label: "Media library", icon: Images },
  { id: "inquiries", label: "Appointment requests", icon: MessageSquare },
  { id: "team", label: "Team & access", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
];
function AdminLogo() {
  const { MEDIA } = useSiteData();
  return <img className="cms-brand-logo" src={MEDIA.logo} alt="Orvella Salon" />;
}
function Login({ onLogin }: { onLogin: () => void }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <div className="cms-login">
      <div className="cms-login-story">
        <a className="cms-brand" href="/">
          <AdminLogo />
          <span>
            ORVELLA<small>THE CONTENT STUDIO</small>
          </span>
        </a>
        <div>
          <span className="cms-eyebrow">A BEAUTIFUL EXPERIENCE, BEHIND THE SCENES</span>
          <h1>
            Your brand.
            <br />
            Your story.
            <br />
            <em>Your studio.</em>
          </h1>
          <p>
            A thoughtful space to curate your website, share your work, and keep every detail
            feeling like you.
          </p>
        </div>
        <span className="cms-login-footer">ORVELLA SALON · NEW DELHI</span>
      </div>
      <div className="cms-login-form">
        <span className="cms-pill">
          <ShieldCheck size={14} /> Private workspace
        </span>
        <h2>Welcome back.</h2>
        <p>Sign in to your content studio.</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            setBusy(true);
            setError("");
            try {
              await api("login", {
                method: "POST",
                body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
              });
              onLogin();
            } catch (err) {
              setError((err as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            Email address
            <input
              type="email"
              name="email"
              placeholder="you@orvella.com"
              autoComplete="username"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </label>
          {error && (
            <p className="cms-error" role="alert">
              {error}
            </p>
          )}
          <button className="cms-button" disabled={busy}>
            {busy ? "Signing in…" : "Sign in to studio"}
            <ArrowUpRight size={18} />
          </button>
        </form>
        <p className="cms-login-help">
          Need access? Ask your website owner to create an account.
          <br />
          First setup: run <code>npm run cms:admin</code> in the project.
        </p>
        <a className="cms-link" href="/">
          ← Back to website
        </a>
      </div>
    </div>
  );
}
export function AdminApp() {
  const [user, setUser] = useState<AdminUser | null>(null),
    [booting, setBooting] = useState(true),
    [tab, setTab] = useState("overview"),
    [mobile, setMobile] = useState(false);
  const [docs, setDocs] = useState<CmsDocument[]>([]),
    [media, setMedia] = useState<MediaItem[]>([]),
    [activity, setActivity] = useState<Activity[]>([]),
    [inquiries, setInquiries] = useState<Inquiry[]>([]),
    [users, setUsers] = useState<AdminUser[]>([]);
  const [selected, setSelected] = useState<CmsDocument | null>(null),
    [draft, setDraft] = useState<Json>(null),
    [query, setQuery] = useState(""),
    [group, setGroup] = useState("All"),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [picker, setPicker] = useState(false),
    [history, setHistory] = useState<Revision[] | null>(null),
    [uploadAlt, setUploadAlt] = useState("");
  const mediaCallback = useRef<((url: string, alt: string) => void) | null>(null);
  const [publishConfirm, setPublishConfirm] = useState(false);
  const dirty = !!selected && JSON.stringify(selected.draft) !== JSON.stringify(draft);
  const refresh = useCallback(async () => {
    const [d, m, a, i] = await Promise.all([
      api<CmsDocument[]>("documents"),
      api<MediaItem[]>("media"),
      api<Activity[]>("activity"),
      api<Inquiry[]>("inquiries"),
    ]);
    setDocs(d);
    setMedia(m);
    setActivity(a);
    setInquiries(i);
  }, []);
  const boot = useCallback(async () => {
    try {
      const result = await api<{ user: AdminUser | null; csrf: string }>("session");
      setUser(result.user);
      setCsrf(result.csrf || "");
      if (result.user) await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBooting(false);
    }
  }, [refresh]);
  useEffect(() => {
    void boot();
    const unauthorized = () => {
      setUser(null);
      setSelected(null);
    };
    window.addEventListener("cms:unauthorized", unauthorized);
    return () => window.removeEventListener("cms:unauthorized", unauthorized);
  }, [boot]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(timeout);
  }, [notice]);
  const attempt = async (fn: () => Promise<void>) => {
    setError("");
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const go = (next: string) => {
    if (dirty && !confirm("You have unsaved changes. Discard them and leave?")) return;
    setTab(next);
    const footer =
      next === "footer" ? docs.find((doc) => doc.id === "layout/footer-settings") : undefined;
    setSelected(footer || null);
    if (footer) setDraft(structuredClone(footer.draft));
    setQuery("");
    setGroup("All");
    setMobile(false);
    setError("");
    if (next === "team" && user?.role === "owner")
      void attempt(async () => setUsers(await api("users")));
  };
  const openDocument = (doc: CmsDocument) => {
    setSelected(doc);
    setDraft(structuredClone(doc.draft));
    setError("");
  };
  const pickMedia = (callback: (url: string, alt: string) => void) => {
    mediaCallback.current = callback;
    setPicker(true);
  };
  const save = async (publish = false) => {
    if (!selected) return;
    await attempt(async () => {
      const result = await api<CmsDocument>(`documents/${encodeURIComponent(selected.id)}`, {
        method: "PUT",
        body: JSON.stringify({ data: draft, version: selected.version, publish }),
      });
      setSelected(result);
      setDraft(result.draft);
      setNotice(publish ? "Your changes are live." : "Draft saved. Your live site is unchanged.");
      await refresh();
    });
    setPublishConfirm(false);
  };
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    await attempt(async () => {
      for (const file of Array.from(files)) {
        if (file.size > 12 * 1024 * 1024) throw new Error(`${file.name} is larger than 12 MB.`);
        await api("media", {
          method: "POST",
          body: new Uint8Array(await file.arrayBuffer()),
          headers: {
            "Content-Type": file.type,
            "X-File-Name": encodeURIComponent(file.name),
            "X-Image-Alt": encodeURIComponent(uploadAlt),
          },
        });
      }
      setMedia(await api("media"));
      setNotice("Images added to your library.");
      setUploadAlt("");
    });
  };
  if (booting) return <div className="cms-app cms-boot">Opening your studio…</div>;
  if (!user)
    return (
      <div className="cms-app">
        <Login onLogin={() => void boot()} />
      </div>
    );
  const draftCount = docs.filter(
    (d) => JSON.stringify(d.draft) !== JSON.stringify(d.published),
  ).length;
  const filtered = docs.filter(
    (d) =>
      (group === "All" || d.group === group) &&
      `${d.title} ${d.group}`.toLowerCase().includes(query.toLowerCase()),
  );
  const pagePreview = selected?.id.startsWith("page/")
    ? selected.id.slice(5)
    : selected?.group.toLowerCase();
  const previewPath =
    pagePreview === "home"
      ? "/"
      : ["about", "services", "bridal", "gallery", "contact"].includes(pagePreview || "")
        ? `/${pagePreview}`
        : "/";
  const mediaGrid = (select = false) => (
    <div className="cms-media-grid">
      {media.map((item) => (
        <div className="cms-media-card" key={item.id}>
          <button
            type="button"
            className="cms-media-image"
            onClick={() => {
              if (select) {
                mediaCallback.current?.(item.url, item.alt);
                setPicker(false);
              } else window.open(item.url, "_blank", "noopener,noreferrer");
            }}
          >
            <img src={item.url} alt={item.alt || item.name} loading="lazy" />
            {select && (
              <span>
                Use image <Plus size={15} />
              </span>
            )}
          </button>
          <div>
            <strong title={item.name}>{item.name}</strong>
            <small>
              {item.width} × {item.height} · {Math.round(item.size / 1024)} KB
            </small>
            {!select && (
              <>
                <label className="cms-sr-only" htmlFor={`alt-${item.id}`}>
                  Alt text for {item.name}
                </label>
                <input
                  id={`alt-${item.id}`}
                  defaultValue={item.alt}
                  placeholder="Describe this image…"
                  onBlur={(e) => {
                    if (e.target.value !== item.alt)
                      void attempt(async () => {
                        await api(`media/${item.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ name: item.name, alt: e.target.value }),
                        });
                        setMedia(await api("media"));
                        setNotice("Image description saved.");
                      });
                  }}
                />
                <button
                  type="button"
                  className="cms-link danger"
                  onClick={() => {
                    if (confirm(`Delete ${item.name}? Images used in content cannot be deleted.`))
                      void attempt(async () => {
                        await api(`media/${item.id}`, { method: "DELETE" });
                        setMedia(await api("media"));
                      });
                  }}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
  return (
    <div className="cms-app">
      {mobile && (
        <button
          className="cms-mobile-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`cms-sidebar ${mobile ? "open" : ""}`}>
        <a className="cms-brand" href="/admin">
          <AdminLogo />
          <span>
            ORVELLA<small>CONTENT STUDIO</small>
          </span>
        </a>
        <div className="cms-workspace">
          <span>
            <AdminLogo />
          </span>
          <div>
            Orvella Salon<small>Your website workspace</small>
          </div>
          <span className="cms-live-dot" />
        </div>
        <p className="cms-nav-caption">WORKSPACE</p>
        <nav>
          {nav
            .filter((n) => n.id !== "team" || user.role === "owner")
            .map((item) => (
              <button
                key={item.id}
                disabled={
                  item.id === "footer" && !docs.some((doc) => doc.id === "layout/footer-settings")
                }
                className={tab === item.id ? "active" : ""}
                onClick={() => go(item.id)}
              >
                <item.icon size={18} />
                {item.label}
                {item.id === "inquiries" && inquiries.some((i) => i.status === "new") && (
                  <span className="cms-count">
                    {inquiries.filter((i) => i.status === "new").length}
                  </span>
                )}
              </button>
            ))}
        </nav>
        <div className="cms-sidebar-bottom">
          <div className="cms-studio-note">
            <Sparkles size={19} />
            <strong>Make it feel like you.</strong>
            <p>Small updates. A lasting impression.</p>
            <a href="/" target="_blank" rel="noreferrer">
              Visit your website <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="cms-user">
            <span>{user.name.charAt(0)}</span>
            <div>
              {user.name}
              <small>{user.role === "owner" ? "Workspace owner" : "Content editor"}</small>
            </div>
            <button
              aria-label="Sign out"
              onClick={() => {
                if (!dirty || confirm("Discard unsaved changes and sign out?"))
                  void attempt(async () => {
                    await api("logout", { method: "POST" });
                    setUser(null);
                  });
              }}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      <div className="cms-main">
        <header className="cms-topbar">
          <button
            className="cms-mobile-menu"
            aria-label="Toggle navigation"
            onClick={() => setMobile(!mobile)}
          >
            <Menu size={20} />
          </button>
          <span>
            Workspace <ChevronRight size={14} />{" "}
            <strong>{selected ? selected.title : nav.find((n) => n.id === tab)?.label}</strong>
          </span>
          <a className="cms-button secondary small" href="/" target="_blank" rel="noreferrer">
            View website <ArrowUpRight size={15} />
          </a>
        </header>
        <main className="cms-main-content">
          {notice && (
            <div className="cms-toast" role="status">
              <Check size={17} />
              {notice}
              <button aria-label="Dismiss notification" onClick={() => setNotice("")}>
                <X size={16} />
              </button>
            </div>
          )}
          {error && (
            <div className="cms-error" role="alert">
              {error}
              <button aria-label="Dismiss error" onClick={() => setError("")}>
                <X size={16} />
              </button>
            </div>
          )}
          {selected ? (
            <>
              <button className="cms-back" onClick={() => go("pages")}>
                <ArrowLeft size={16} /> All content
              </button>
              <div className="cms-heading">
                <div>
                  <span className="cms-eyebrow">{selected.group}</span>
                  <h1>{selected.title}</h1>
                  <p>
                    Shape your story. Save a draft, preview it, then publish when it feels right.
                  </p>
                </div>
                <span className={`cms-status ${dirty ? "amber" : ""}`}>
                  <span />
                  {dirty
                    ? "Unsaved changes"
                    : JSON.stringify(selected.draft) !== JSON.stringify(selected.published)
                      ? "Draft changes"
                      : "Published"}
                </span>
              </div>
              <div className="cms-editor-layout">
                <section className="cms-panel cms-editor">
                  {selected.id === "layout/footer-settings" ? (
                    <FooterEditor value={draft} onChange={setDraft} pickMedia={pickMedia} />
                  ) : (
                    <ContentFields value={draft} onChange={setDraft} pickMedia={pickMedia} />
                  )}
                </section>
                <aside className="cms-editor-aside">
                  <div className="cms-panel">
                    <h3>Publishing</h3>
                    <p>Your live website only changes when you publish.</p>
                    <button
                      className="cms-button full"
                      disabled={busy}
                      onClick={() => setPublishConfirm(true)}
                    >
                      <Send size={16} /> Publish changes
                    </button>
                    <button
                      className="cms-button secondary full"
                      disabled={busy}
                      onClick={() => void save()}
                    >
                      <Save size={16} /> Save draft
                    </button>
                    <a
                      className="cms-button ghost full"
                      href={`${previewPath}?cmsPreview=1`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Eye size={16} /> Preview saved draft
                    </a>
                    <hr />
                    <dl>
                      <dt>Last saved</dt>
                      <dd>{dateLabel(selected.updatedAt)}</dd>
                      <dt>Revision</dt>
                      <dd>Version {selected.version}</dd>
                    </dl>
                  </div>
                  <div className="cms-panel">
                    <History size={22} />
                    <h3>A little peace of mind</h3>
                    <p>Every save keeps a copy of your previous content.</p>
                    <button
                      className="cms-link"
                      onClick={() =>
                        void attempt(async () =>
                          setHistory(await api(`revisions/${encodeURIComponent(selected.id)}`)),
                        )
                      }
                    >
                      View revision history <ArrowUpRight size={14} />
                    </button>
                  </div>
                </aside>
              </div>
            </>
          ) : tab === "overview" ? (
            <>
              <div className="cms-heading">
                <div>
                  <span className="cms-eyebrow">YOUR CREATIVE WORKSPACE</span>
                  <h1>
                    A beautiful day to create<span className="cms-heading-dot">.</span>
                  </h1>
                  <p>Welcome back, {user.name.split(" ")[0]}. Your next chapter starts here.</p>
                </div>
                <button className="cms-button" onClick={() => go("pages")}>
                  <Plus size={17} /> Manage content
                </button>
              </div>
              <div className="cms-stats">
                {[
                  {
                    label: "Content documents",
                    value: docs.length,
                    detail: "Across your entire website",
                    icon: Files,
                  },
                  {
                    label: "Images in your library",
                    value: media.length,
                    detail: "Ready for their next moment",
                    icon: Images,
                  },
                  {
                    label: "Drafts in progress",
                    value: draftCount,
                    detail: "Waiting for your finishing touch",
                    icon: Clock3,
                  },
                  {
                    label: "New requests",
                    value: inquiries.filter((i) => i.status === "new").length,
                    detail: "Your next client experience",
                    icon: MessageSquare,
                  },
                ].map((s) => (
                  <div className="cms-stat" key={s.label}>
                    <div>
                      <span>{s.label}</span>
                      <s.icon size={18} />
                    </div>
                    <strong>{String(s.value).padStart(2, "0")}</strong>
                    <p>{s.detail}</p>
                  </div>
                ))}
              </div>
              <div className="cms-overview-grid">
                <section className="cms-feature">
                  <div>
                    <span className="cms-eyebrow">THE DETAILS MAKE THE DIFFERENCE</span>
                    <h2>
                      A fresh perspective.
                      <br />
                      <em>A lasting impression.</em>
                    </h2>
                    <p>
                      Update a headline. Showcase your latest work.
                      <br />
                      Keep your website as considered as your salon.
                    </p>
                    <button
                      className="cms-button"
                      onClick={() => {
                        go("pages");
                        setGroup("Page builder");
                      }}
                    >
                      Explore your pages <ArrowUpRight size={17} />
                    </button>
                  </div>
                  <div className="cms-feature-art">
                    <span>
                      <AdminLogo />
                    </span>
                    <div className="cms-art-ring" />
                    <small>CURATED BY YOU</small>
                  </div>
                </section>
                <section className="cms-panel cms-quick">
                  <h3>Make your next move</h3>
                  <p>Everything you need, a click away.</p>
                  {[
                    {
                      title: "Edit your website",
                      text: "Headlines, stories & the little details",
                      icon: Files,
                      target: "pages",
                    },
                    {
                      title: "Refresh your imagery",
                      text: "Upload, organize & make an impression",
                      icon: ImagePlus,
                      target: "media",
                    },
                    {
                      title: "Connect with clients",
                      text: "See your latest appointment requests",
                      icon: MessageSquare,
                      target: "inquiries",
                    },
                  ].map((x) => (
                    <button key={x.title} onClick={() => go(x.target)}>
                      <span>
                        <x.icon size={19} />
                      </span>
                      <div>
                        <strong>{x.title}</strong>
                        <small>{x.text}</small>
                      </div>
                      <ChevronRight size={17} />
                    </button>
                  ))}
                </section>
              </div>
              <ActivityPanel activity={activity} refresh={refresh} />
            </>
          ) : tab === "pages" ? (
            <>
              <div className="cms-heading">
                <div>
                  <span className="cms-eyebrow">TELL YOUR STORY</span>
                  <h1>Pages & content.</h1>
                  <p>Every headline, every detail. Curated by you.</p>
                </div>
                <span className="cms-pill">{docs.length} content documents</span>
              </div>
              <div className="cms-content-toolbar">
                <label className="cms-search">
                  <Search size={17} />
                  <input
                    aria-label="Search content"
                    placeholder="Find a page, section or collection…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <label className="cms-filter">
                  <span className="cms-sr-only">Content group</span>
                  <select
                    aria-label="Content group"
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                  >
                    {["All", ...new Set(docs.map((d) => d.group))].map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="cms-document-grid">
                {filtered.map((doc) => (
                  <button className="cms-document" key={doc.id} onClick={() => openDocument(doc)}>
                    <div className="cms-document-top">
                      <span className="cms-document-icon">
                        {doc.kind === "page" ? (
                          <Files size={23} />
                        ) : doc.kind === "collection" ? (
                          <Images size={23} />
                        ) : (
                          <Settings size={23} />
                        )}
                      </span>
                      <ArrowUpRight size={18} />
                    </div>
                    <span className="cms-eyebrow">{doc.group}</span>
                    <h3>{doc.title}</h3>
                    <p>
                      {doc.kind === "page"
                        ? "SEO settings & new page sections"
                        : doc.kind === "collection"
                          ? `${Array.isArray(doc.draft) ? doc.draft.length : "Manage"} items · add, edit & reorder`
                          : "Text, imagery & section details"}
                    </p>
                    <div className="cms-document-footer">
                      <span
                        className={`cms-status ${JSON.stringify(doc.draft) !== JSON.stringify(doc.published) ? "amber" : ""}`}
                      >
                        <span />
                        {JSON.stringify(doc.draft) !== JSON.stringify(doc.published)
                          ? "Draft changes"
                          : "Published"}
                      </span>
                      <small>v{doc.version}</small>
                    </div>
                  </button>
                ))}
              </div>
              {!filtered.length && <div className="cms-empty">No content matches your search.</div>}
            </>
          ) : tab === "media" ? (
            <>
              <div className="cms-heading">
                <div>
                  <span className="cms-eyebrow">YOUR VISUAL STORY</span>
                  <h1>The media library.</h1>
                  <p>A home for the images that make your brand unmistakably yours.</p>
                </div>
                <label className="cms-button">
                  <Upload size={17} />
                  {busy ? "Uploading…" : "Upload images"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    multiple
                    hidden
                    disabled={busy}
                    onChange={(e) => void upload(e.target.files)}
                  />
                </label>
              </div>
              <div
                className="cms-upload-zone"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void upload(e.dataTransfer.files);
                }}
              >
                <div className="cms-upload-icon">
                  <Upload size={23} />
                </div>
                <h3>Beautiful things belong here.</h3>
                <p>
                  Drop images here, or use the upload button. JPG, PNG, WebP, AVIF or GIF · up to 12
                  MB each.
                </p>
                <p>
                  Images are optimized automatically. Original site assets remain available in their
                  content fields.
                </p>
              </div>
              {mediaGrid()}
            </>
          ) : tab === "inquiries" ? (
            <>
              <div className="cms-heading">
                <div>
                  <span className="cms-eyebrow">MAKE A CONNECTION</span>
                  <h1>Appointment requests.</h1>
                  <p>A thoughtful experience begins with a thoughtful reply.</p>
                </div>
                <span className="cms-pill">{inquiries.length} requests</span>
              </div>
              {!inquiries.length ? (
                <div className="cms-panel cms-empty">
                  <MessageSquare size={32} />
                  <h3>Your next conversation starts here.</h3>
                  <p>Appointment requests submitted on the website will appear here.</p>
                </div>
              ) : (
                <div className="cms-inquiries">
                  {inquiries.map((i) => (
                    <article className="cms-panel" key={i.id}>
                      <div className="cms-section-heading">
                        <div>
                          <h3>{i.name}</h3>
                          <p>
                            {i.service} · {dateLabel(i.createdAt)}
                          </p>
                        </div>
                        <label>
                          <span className="cms-sr-only">Status for {i.name}</span>
                          <select
                            value={i.status}
                            onChange={(e) =>
                              void attempt(async () => {
                                await api(`inquiries/${i.id}`, {
                                  method: "PATCH",
                                  body: JSON.stringify({ status: e.target.value }),
                                });
                                setInquiries(await api("inquiries"));
                              })
                            }
                          >
                            {["new", "contacted", "confirmed", "closed"].map((v) => (
                              <option key={v}>{v}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <div className="cms-inquiry-details">
                        <a href={`tel:${i.phone}`}>{i.phone}</a>
                        {i.email && <a href={`mailto:${i.email}`}>{i.email}</a>}
                        <span>
                          {i.date} {i.time}
                        </span>
                      </div>
                      <p>{i.message || "No additional notes."}</p>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : tab === "team" ? (
            <>
              <div className="cms-heading">
                <div>
                  <span className="cms-eyebrow">BETTER TOGETHER</span>
                  <h1>Your studio team.</h1>
                  <p>Owners manage access. Editors can curate and publish content.</p>
                </div>
              </div>
              <div className="cms-settings-grid">
                <section className="cms-panel">
                  <h3>Workspace members</h3>
                  {users.map((u) => (
                    <div className="cms-member" key={u.id}>
                      <span>{u.name.charAt(0)}</span>
                      <div>
                        <strong>{u.name}</strong>
                        <small>
                          {u.email} · {u.role}
                        </small>
                      </div>
                      {u.id !== user.id && (
                        <button
                          className="cms-link danger"
                          onClick={() => {
                            if (confirm(`Remove access for ${u.name}?`))
                              void attempt(async () => {
                                await api(`users/${u.id}`, { method: "DELETE" });
                                setUsers(await api("users"));
                              });
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </section>
                <section className="cms-panel">
                  <h3>Add an administrator</h3>
                  <p>Share their credentials privately and ask them to change their password.</p>
                  <form
                    className="cms-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const data = Object.fromEntries(new FormData(form));
                      void attempt(async () => {
                        await api("users", { method: "POST", body: JSON.stringify(data) });
                        setUsers(await api("users"));
                        form.reset();
                        setNotice("Administrator added.");
                      });
                    }}
                  >
                    <label>
                      Full name
                      <input name="name" required />
                    </label>
                    <label>
                      Email address
                      <input name="email" type="email" required />
                    </label>
                    <label>
                      Temporary password
                      <input
                        name="password"
                        type="password"
                        minLength={12}
                        maxLength={128}
                        autoComplete="new-password"
                        required
                      />
                    </label>
                    <label>
                      Access level
                      <select name="role">
                        <option value="editor">Editor</option>
                        <option value="owner">Owner</option>
                      </select>
                    </label>
                    <button className="cms-button" disabled={busy}>
                      <Plus size={16} /> Create account
                    </button>
                  </form>
                </section>
              </div>
            </>
          ) : (
            <>
              <div className="cms-heading">
                <div>
                  <span className="cms-eyebrow">YOUR WORKSPACE, YOUR WAY</span>
                  <h1>Settings.</h1>
                  <p>Keep your account secure and your studio in good shape.</p>
                </div>
              </div>
              <div className="cms-settings-grid">
                <section className="cms-panel">
                  <h3>Change your password</h3>
                  <p>Use at least 12 characters. You’ll sign in again after changing it.</p>
                  <form
                    className="cms-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const data = Object.fromEntries(new FormData(e.currentTarget));
                      void attempt(async () => {
                        await api("password", { method: "POST", body: JSON.stringify(data) });
                        setUser(null);
                      });
                    }}
                  >
                    <label>
                      Current password
                      <input
                        type="password"
                        name="currentPassword"
                        autoComplete="current-password"
                        required
                      />
                    </label>
                    <label>
                      New password
                      <input
                        type="password"
                        name="password"
                        minLength={12}
                        maxLength={128}
                        autoComplete="new-password"
                        required
                      />
                    </label>
                    <button className="cms-button" disabled={busy}>
                      <ShieldCheck size={16} /> Update password
                    </button>
                  </form>
                </section>
                <section className="cms-panel">
                  <h3>Site details</h3>
                  <p>Update your address, contact information, opening hours, and social links.</p>
                  <button
                    className="cms-button secondary"
                    onClick={() => {
                      setTab("pages");
                      const doc = docs.find((d) => d.id === "SITE");
                      if (doc) openDocument(doc);
                    }}
                  >
                    Edit site settings <ArrowUpRight size={16} />
                  </button>
                  <hr />
                  <h3>Backups</h3>
                  <p>
                    Your database contains content, accounts, images and appointment requests.
                    Create a backup from your project with <code>npm run cms:backup</code>.
                  </p>
                </section>
              </div>
            </>
          )}
          <footer className="cms-footer">
            ORVELLA CONTENT STUDIO <span>Made for your next chapter.</span>
          </footer>
        </main>
      </div>
      <Dialog.Root open={picker} onOpenChange={setPicker}>
        <Dialog.Portal>
          <Dialog.Overlay className="cms-dialog-overlay" />
          <Dialog.Content className="cms-app cms-dialog">
            <div className="cms-section-heading">
              <div>
                <Dialog.Title>Choose your image</Dialog.Title>
                <Dialog.Description>
                  Pick an image from your library or upload something new.
                </Dialog.Description>
              </div>
              <Dialog.Close className="cms-icon-button" aria-label="Close media library">
                <X size={20} />
              </Dialog.Close>
            </div>
            <div className="cms-picker-upload">
              <label className="cms-field">
                Image description
                <input
                  value={uploadAlt}
                  onChange={(e) => setUploadAlt(e.target.value)}
                  placeholder="Describe the image for accessibility…"
                />
              </label>
              <label className="cms-button">
                <Upload size={16} />
                {busy ? "Uploading…" : "Upload image"}
                <input
                  hidden
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  disabled={busy}
                  onChange={(e) => void upload(e.target.files)}
                />
              </label>
            </div>
            {media.length ? (
              mediaGrid(true)
            ) : (
              <div className="cms-empty">
                <Images size={32} />
                <h3>Your library is ready for its first image.</h3>
                <p>Upload a photo to add it to your content.</p>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root
        open={history !== null}
        onOpenChange={(open) => {
          if (!open) setHistory(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="cms-dialog-overlay" />
          <Dialog.Content className="cms-app cms-dialog">
            <div className="cms-section-heading">
              <div>
                <Dialog.Title>Revision history</Dialog.Title>
                <Dialog.Description>
                  Restore an earlier version into your editor. Save or publish it when ready.
                </Dialog.Description>
              </div>
              <Dialog.Close className="cms-icon-button" aria-label="Close revision history">
                <X size={20} />
              </Dialog.Close>
            </div>
            {history?.length ? (
              history.map((r) => (
                <div className="cms-revision" key={r.id}>
                  <div>
                    <strong>{r.action}</strong>
                    <p>
                      {dateLabel(r.createdAt)} · {r.actor}
                    </p>
                  </div>
                  <button
                    className="cms-button secondary"
                    onClick={() => {
                      if (!dirty || confirm("Replace unsaved changes with this revision?")) {
                        setDraft(r.data);
                        setHistory(null);
                        setNotice("Revision loaded into the editor. Save or publish to apply it.");
                      }
                    }}
                  >
                    Restore
                  </button>
                </div>
              ))
            ) : (
              <div className="cms-empty">Previous versions will appear after your first save.</div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root open={publishConfirm} onOpenChange={setPublishConfirm}>
        <Dialog.Portal>
          <Dialog.Overlay className="cms-dialog-overlay" />
          <Dialog.Content className="cms-app cms-dialog small">
            <Dialog.Title>Ready for the spotlight?</Dialog.Title>
            <Dialog.Description>
              Publish your changes to {selected?.title}. They will be visible to everyone visiting
              your website.
            </Dialog.Description>
            <div className="cms-dialog-actions">
              <Dialog.Close className="cms-button secondary">Keep editing</Dialog.Close>
              <button className="cms-button" disabled={busy} onClick={() => void save(true)}>
                {busy ? "Publishing…" : "Publish changes"}
                <Send size={16} />
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
