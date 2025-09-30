import { useEffect, useMemo, useRef, useState } from "react";

// Personal Chef one-file site with inline editing + localStorage persistence.
// You can: toggle Edit Mode, change text, add/remove sections, upload images (local preview),
// import/export JSON, and swap gallery/hero images. No backend required.

const defaultGallery = [
  { src: "https://images.unsplash.com/photo-1543351611-58f69d87c696?q=80&w=1200", alt: "Seared salmon with citrus glaze" },
  { src: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?q=80&w=1200", alt: "Bavette steak with chimichurri" },
  { src: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1200", alt: "Seasonal roasted vegetables" },
  { src: "https://images.unsplash.com/photo-1516684921892-2d56fdbdc83f?q=80&w=1200", alt: "Fresh pasta with lemon and herbs" },
  { src: "https://images.unsplash.com/photo-1478144592103-25e218a04891?q=80&w=1200", alt: "Artisan bread and dips" },
  { src: "https://images.unsplash.com/photo-1526318472351-c75fcf070305?q=80&w=1200", alt: "Chocolate torte with berries" }
];

const defaultData = {
  brand: "Gideon",
  hero: {
    title: "Personal Chef for Intimate Dinners & Small Events",
    subtitle:
      "Thoughtful, seasonal cooking with a relaxed, modern vibe. I handle the menu, shopping, cooking, and clean‑up—so you can actually enjoy your own party.",
    image:
      "https://images.unsplash.com/photo-1478145046317-39f10e56b5e9?q=80&w=1600",
    stats: [
      { value: "250+", label: "Guests fed" },
      { value: "4.9★", label: "Average rating" },
      { value: "SLC", label: "Based in Utah" }
    ]
  },
  about: {
    kicker: "About",
    headline: "Food that feels like you—just turned up a notch",
    paragraphs: [
      "I’m Gideon—homegrown cook, obsessed with seasonal produce, nostalgic comfort food, and plates that look good without trying too hard. I work clean, cook with intention, and leave your kitchen better than I found it.",
      "Dietary needs? Celiac‑safe workflow, dairy‑light options, and plant‑forward menus are all in my wheelhouse. I’ve fed families, date nights, and rowdy birthday crews; the goal is the same: delicious food, chill energy."
    ],
    facts: [
      "Based in Salt Lake City; serving SLC → Provo → Park City",
      "Bring‑my‑own knives; can bring cookware as needed",
      "Sourcing from local farms & markets when possible",
      "Kitchen reset & clean‑up included"
    ]
  },
  services: [
    { title: "In‑Home Dinner Parties", desc: "Multi‑course menus cooked in your kitchen—zero stress, maximum vibe.", price: "from $85 / guest (min 6)" },
    { title: "Weekly Chef Service", desc: "Custom meal prep with your dietary needs dialed in.", price: "from $325 / week" },
    { title: "Date Night Upgrade", desc: "Three courses, flowers, and playlists handled.", price: "$300 flat (2 guests)" },
    { title: "Small Events & Pop‑ups", desc: "Birthdays, launch parties, backyard hangs—let’s feed the crew.", price: "custom" }
  ],
  menus: [
    {
      name: "Seasonal Utah Harvest",
      items: [
        "Heirloom tomato + balsamic strawberries, basil oil",
        "Brown‑butter seared trout, lemon caper pan sauce, charred broccolini",
        "Honey‑thyme roasted peaches, vanilla crème fraîche"
      ]
    },
    {
      name: "Comfort, Elevated",
      items: [
        "Soft polenta, wild mushrooms, garlic confit",
        "Braised short rib, potato purée, crispy shallots",
        "Salted chocolate pot de crème"
      ]
    },
    {
      name: "Plant‑Forward Feast",
      items: [
        "Shaved fennel + citrus salad, pistachio dukkah",
        "Miso‑glazed eggplant, sesame rice, chili crunch",
        "Coconut‑lime panna cotta, macerated berries"
      ]
    }
  ],
  testimonials: [
    { quote: "Best dinner we’ve hosted—felt like a restaurant popped up in our kitchen.", name: "Maya R." },
    { quote: "Seamless from planning to clean‑up. The short rib was unreal.", name: "Drew P." },
    { quote: "Dialed in my celiac needs without making it a big deal—so good.", name: "Kenzie L." }
  ],
  gallery: defaultGallery,
  contact: { email: "chef@gideon.example" }
};

const STORAGE_KEY = "chef-site-data-v1";

function usePersistentState() {
  const [data, setData] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultData;
    } catch {
      return defaultData;
    }
  });
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);
  return [data, setData];
}

function SectionTitle({ label, kicker }) {
  return (
    <div className="max-w-5xl mx-auto px-6">
      {kicker && (
        <p className="uppercase tracking-widest text-xs text-zinc-500 mb-2">{kicker}</p>
      )}
      <h2 className="text-2xl md:text-3xl font-semibold text-zinc-100">{label}</h2>
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-semibold text-zinc-100">{value}</div>
      <div className="text-xs uppercase tracking-wide text-zinc-400">{label}</div>
    </div>
  );
}

function Toolbar({ onExport, onImportClick, edit, setEdit, onReset }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      <button
        onClick={() => setEdit(!edit)}
        className="px-4 py-2 rounded-2xl bg-white text-zinc-900 font-medium shadow border border-zinc-200"
      >
        {edit ? "Exit Edit Mode" : "Edit Mode"}
      </button>
      {edit && (
        <div className="grid gap-2">
          <button onClick={onExport} className="px-4 py-2 rounded-2xl bg-zinc-900 text-white border border-white/10">Export JSON</button>
          <button onClick={onImportClick} className="px-4 py-2 rounded-2xl bg-zinc-900 text-white border border-white/10">Import JSON</button>
          <button onClick={onReset} className="px-4 py-2 rounded-2xl bg-rose-600 text-white">Reset to Default</button>
        </div>
      )}
    </div>
  );
}

function FileButton({ label, accept = "image/*", multiple = false, onFiles }) {
  const inputRef = useRef(null);
  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="px-3 py-2 rounded-xl border border-white/10 bg-zinc-900/50 text-sm"
      >
        {label}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => onFiles(Array.from(e.target.files || []))}
      />
    </div>
  );
}

export default function ChefPortfolio() {
  const [data, setData] = usePersistentState();
  const [edit, setEdit] = useState(false);

  useEffect(() => {
    document.title = `${data.brand} – Personal Chef`;
  }, [data.brand]);

  // JSON import/export handlers
  const fileInput = useRef(null);
  const onExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "chef-site-data.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const onImportClick = () => fileInput.current?.click();
  const onImport = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const next = JSON.parse(String(reader.result));
        setData(next);
      } catch {}
    };
    reader.readAsText(f);
  };
  const onReset = () => setData(defaultData);

  // Helpers for editing
  const update = (path, value) => {
    setData((prev) => {
      const next = structuredClone(prev);
      const segs = Array.isArray(path) ? path : String(path).split(".");
      let cur = next;
      for (let i = 0; i < segs.length - 1; i++) cur = cur[segs[i]];
      cur[segs.at(-1)] = value;
      return next;
    });
  };

  const addGalleryFiles = async (files) => {
    const items = await Promise.all(
      files.map(async (f) => ({ src: URL.createObjectURL(f), alt: f.name }))
    );
    setData((prev) => ({ ...prev, gallery: [...prev.gallery, ...items] }));
  };

  const handleInquiry = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = encodeURIComponent(
      `Hey ${data.brand},

Name: ${form.get("name")}
Email: ${form.get("email")}
Event date: ${form.get("date")}
Guests: ${form.get("guests")}
Details: ${form.get("message")}`
    );
    window.location.href = `mailto:${data.contact.email}?subject=Chef%20Inquiry&body=${body}`;
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200">
      {/* Hidden file input for JSON import */}
      <input ref={fileInput} type="file" accept="application/json" className="hidden" onChange={onImport} />
      <Toolbar onExport={onExport} onImportClick={onImportClick} edit={edit} setEdit={setEdit} onReset={onReset} />

      {/* NAV */}
      <header className="sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/50 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <a href="#top" className="font-semibold tracking-tight text-zinc-100">{data.brand}</a>
          <nav className="hidden md:flex gap-6 text-sm text-zinc-300">
            <a href="#about" className="hover:text-white">About</a>
            <a href="#services" className="hover:text-white">Services</a>
            <a href="#menus" className="hover:text-white">Sample Menus</a>
            <a href="#gallery" className="hover:text-white">Gallery</a>
            <a href="#testimonials" className="hover:text-white">Reviews</a>
            <a href="#contact" className="hover:text-white">Book</a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section id="top" className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/30 via-zinc-900 to-zinc-950" />
        <div className="relative max-w-6xl mx-auto px-6 py-24 md:py-36 grid md:grid-cols-2 gap-12">
          <div>
            {edit ? (
              <>
                <input
                  className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-4 py-3 text-white text-3xl md:text-5xl font-semibold"
                  value={data.hero.title}
                  onChange={(e) => update(["hero", "title"], e.target.value)}
                />
                <textarea
                  className="w-full mt-4 bg-zinc-900/60 border border-white/10 rounded-xl px-4 py-3 text-zinc-200"
                  value={data.hero.subtitle}
                  onChange={(e) => update(["hero", "subtitle"], e.target.value)}
                />
                <div className="mt-3 flex items-center gap-3">
                  <input
                    className="flex-1 bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm"
                    value={data.hero.image}
                    onChange={(e) => update(["hero", "image"], e.target.value)}
                    placeholder="Paste image URL"
                  />
                  <FileButton label="Upload hero image" onFiles={(files) => {
                    const f = files[0];
                    if (f) update(["hero", "image"], URL.createObjectURL(f));
                  }} />
                </div>
              </>
            ) : (
              <>
                <h1 className="text-4xl md:text-6xl font-semibold leading-tight text-white">{data.hero.title}</h1>
                <p className="mt-6 text-lg text-zinc-300 max-w-prose">{data.hero.subtitle}</p>
              </>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#contact" className="px-5 py-3 rounded-2xl bg-white text-zinc-900 font-medium shadow hover:translate-y-[-1px] transition">Request a Date</a>
              <a href="#menus" className="px-5 py-3 rounded-2xl border border-white/20 text-white hover:bg-white/10 transition">See Sample Menus</a>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6">
              {data.hero.stats.map((s, i) => (
                <div key={i} className="text-center">
                  {edit ? (
                    <div className="space-y-2">
                      <input
                        className="w-full bg-zinc-900/60 border border-white/10 rounded-lg px-2 py-1 text-center"
                        value={s.value}
                        onChange={(e) => {
                          const next = [...data.hero.stats];
                          next[i] = { ...next[i], value: e.target.value };
                          update(["hero", "stats"], next);
                        }}
                      />
                      <input
                        className="w-full bg-zinc-900/60 border border-white/10 rounded-lg px-2 py-1 text-center text-xs"
                        value={s.label}
                        onChange={(e) => {
                          const next = [...data.hero.stats];
                          next[i] = { ...next[i], label: e.target.value };
                          update(["hero", "stats"], next);
                        }}
                      />
                    </div>
                  ) : (
                    <Stat value={s.value} label={s.label} />
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="md:h-[520px] h-72 rounded-3xl overflow-hidden shadow-xl border border-white/10">
            <img src={data.hero.image} alt="Plating a dish" className="w-full h-full object-cover"/>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="py-20">
        <SectionTitle kicker={data.about.kicker} label={data.about.headline} />
        <div className="max-w-5xl mx-auto px-6 mt-6 grid md:grid-cols-5 gap-10 items-start">
          <div className="md:col-span-3 text-zinc-300 leading-relaxed space-y-4">
            {data.about.paragraphs.map((p, i) => (
              edit ? (
                <textarea
                  key={i}
                  className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-4 py-3"
                  value={p}
                  onChange={(e) => {
                    const next = [...data.about.paragraphs];
                    next[i] = e.target.value;
                    update(["about", "paragraphs"], next);
                  }}
                />
              ) : (
                <p key={i}>{p}</p>
              )
            ))}
            {edit && (
              <button
                className="text-sm px-3 py-2 rounded-xl border border-white/10 bg-zinc-900/50"
                onClick={() => update(["about", "paragraphs"], [...data.about.paragraphs, "New paragraph..."])}
              >
                + Add paragraph
              </button>
            )}
          </div>
          <div className="md:col-span-2 bg-zinc-900/60 rounded-2xl border border-white/10 p-5">
            <h3 className="text-zinc-100 font-medium">Quick Facts</h3>
            <ul className="mt-3 space-y-2 text-zinc-300 text-sm">
              {data.about.facts.map((f, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span>•</span>
                  {edit ? (
                    <input
                      className="flex-1 bg-transparent border-b border-white/10 focus:outline-none px-1"
                      value={f}
                      onChange={(e) => {
                        const next = [...data.about.facts];
                        next[i] = e.target.value;
                        update(["about", "facts"], next);
                      }}
                    />
                  ) : (
                    <span>{f}</span>
                  )}
                </li>
              ))}
            </ul>
            {edit && (
              <button
                className="mt-3 text-sm px-3 py-2 rounded-xl border border-white/10 bg-zinc-900/50"
                onClick={() => update(["about", "facts"], [...data.about.facts, "New fact..."])}
              >
                + Add fact
              </button>
            )}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="py-20 bg-zinc-900/40 border-y border-white/10">
        <SectionTitle kicker="Offerings" label="Services & Starter Pricing" />
        <div className="max-w-6xl mx-auto px-6 mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {data.services.map((s, idx) => (
            <div key={idx} className="rounded-2xl border border-white/10 bg-zinc-900/40 p-5 hover:bg-zinc-900/60 transition shadow">
              {edit ? (
                <>
                  <input
                    className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-zinc-100 font-medium"
                    value={s.title}
                    onChange={(e) => {
                      const next = [...data.services];
                      next[idx].title = e.target.value;
                      update(["services"], next);
                    }}
                  />
                  <textarea
                    className="w-full mt-2 bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm"
                    value={s.desc}
                    onChange={(e) => {
                      const next = [...data.services];
                      next[idx].desc = e.target.value;
                      update(["services"], next);
                    }}
                  />
                  <input
                    className="w-full mt-2 bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm text-emerald-300"
                    value={s.price}
                    onChange={(e) => {
                      const next = [...data.services];
                      next[idx].price = e.target.value;
                      update(["services"], next);
                    }}
                  />
                  <div className="mt-2 flex justify-end">
                    <button className="text-xs px-2 py-1 rounded-lg border border-white/10" onClick={() => update(["services"], data.services.filter((_, i) => i !== idx))}>Remove</button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-zinc-100 font-medium">{s.title}</h3>
                  <p className="text-sm text-zinc-300 mt-2">{s.desc}</p>
                  <div className="text-sm text-emerald-300 mt-4 font-medium">{s.price}</div>
                </>
              )}
            </div>
          ))}
        </div>
        {edit && (
          <div className="max-w-6xl mx-auto px-6 mt-4">
            <button className="text-sm px-3 py-2 rounded-xl border border-white/10 bg-zinc-900/50" onClick={() => update(["services"], [...data.services, { title: "New Service", desc: "Describe it...", price: "from $0" }])}>+ Add service</button>
          </div>
        )}
        <p className="max-w-5xl mx-auto px-6 mt-6 text-sm text-zinc-400">Pricing varies with menu, shopping, dietary needs, and travel. I’ll send a flat quote after a quick call.</p>
      </section>

      {/* MENUS */}
      <section id="menus" className="py-20">
        <SectionTitle kicker="Taste" label="Sample menus (fully customizable)" />
        <div className="max-w-6xl mx-auto px-6 mt-8 grid md:grid-cols-3 gap-6">
          {data.menus.map((m, midx) => (
            <div key={midx} className="rounded-2xl border border-white/10 bg-zinc-900/40 p-6">
              {edit ? (
                <>
                  <input
                    className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-zinc-100 font-medium"
                    value={m.name}
                    onChange={(e) => {
                      const next = [...data.menus];
                      next[midx].name = e.target.value;
                      update(["menus"], next);
                    }}
                  />
                  <ul className="mt-3 space-y-2">
                    {m.items.map((it, iidx) => (
                      <li key={iidx} className="flex gap-2 items-center">
                        <span className="text-zinc-500">•</span>
                        <input
                          className="flex-1 bg-transparent border-b border-white/10 px-1"
                          value={it}
                          onChange={(e) => {
                            const next = [...data.menus];
                            next[midx].items[iidx] = e.target.value;
                            update(["menus"], next);
                          }}
                        />
                        <button className="text-xs px-2 py-1 rounded-lg border border-white/10" onClick={() => {
                          const next = [...data.menus];
                          next[midx].items = next[midx].items.filter((_, j) => j !== iidx);
                          update(["menus"], next);
                        }}>−</button>
                      </li>
                    ))}
                  </ul>
                  <button className="mt-3 text-sm px-3 py-2 rounded-xl border border-white/10 bg-zinc-900/50" onClick={() => {
                    const next = [...data.menus];
                    next[midx].items.push("New course...");
                    update(["menus"], next);
                  }}>+ Add course</button>
                  <div className="mt-3 flex justify-end">
                    <button className="text-xs px-2 py-1 rounded-lg border border-white/10" onClick={() => update(["menus"], data.menus.filter((_, i) => i !== midx))}>Remove menu</button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-lg text-zinc-100 font-medium">{m.name}</h3>
                  <ul className="mt-4 space-y-3 text-zinc-300">
                    {m.items.map((it, i) => <li key={i}>• {it}</li>)}
                  </ul>
                </>
              )}
            </div>
          ))}
        </div>
        {edit && (
          <div className="max-w-6xl mx-auto px-6 mt-4">
            <button className="text-sm px-3 py-2 rounded-xl border border-white/10 bg-zinc-900/50" onClick={() => update(["menus"], [...data.menus, { name: "New Menu", items: ["Starter...", "Main...", "Dessert..."] }])}>+ Add menu</button>
          </div>
        )}
      </section>

      {/* GALLERY */}
      <section id="gallery" className="py-20 bg-zinc-900/40 border-y border-white/10">
        <SectionTitle kicker="Work" label="Plates & moments" />
        <div className="max-w-6xl mx-auto px-6 mt-8">
          {edit && (
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <FileButton label="Upload images" multiple onFiles={addGalleryFiles} />
              <input
                placeholder="Paste image URL and press Add"
                className="bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const url = e.currentTarget.value.trim();
                    if (url) {
                      setData((prev) => ({ ...prev, gallery: [...prev.gallery, { src: url, alt: "" }] }));
                      e.currentTarget.value = "";
                    }
                  }
                }}
              />
              <button
                className="px-3 py-2 rounded-xl border border-white/10 bg-zinc-900/50 text-sm"
                onClick={() => setData((prev) => ({ ...prev, gallery: [] }))}
              >
                Clear gallery
              </button>
            </div>
          )}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {data.gallery.map((g, i) => (
              <figure key={i} className="group rounded-2xl overflow-hidden border border-white/10 bg-zinc-900/40 relative">
                <img src={g.src} alt={g.alt || "Gallery image"} className="w-full h-60 object-cover"/>
                {edit && (
                  <div className="absolute inset-x-0 bottom-0 bg-black/40 p-2 flex gap-2">
                    <input
                      className="flex-1 bg-transparent border-b border-white/20 text-xs px-1"
                      value={g.alt || ""}
                      placeholder="Alt / caption"
                      onChange={(e) => {
                        const next = [...data.gallery];
                        next[i] = { ...next[i], alt: e.target.value };
                        update(["gallery"], next);
                      }}
                    />
                    <button className="text-xs px-2 py-1 rounded-lg border border-white/20" onClick={() => update(["gallery"], data.gallery.filter((_, j) => j !== i))}>Remove</button>
                  </div>
                )}
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-20">
        <SectionTitle kicker="Social proof" label="What people say" />
        <div className="max-w-5xl mx-auto px-6 mt-8 grid md:grid-cols-3 gap-6">
          {data.testimonials.map((t, i) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-zinc-900/40 p-6">
              {edit ? (
                <div className="space-y-2">
                  <textarea
                    className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-zinc-200"
                    value={t.quote}
                    onChange={(e) => {
                      const next = [...data.testimonials];
                      next[i].quote = e.target.value;
                      update(["testimonials"], next);
                    }}
                  />
                  <input
                    className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm"
                    value={t.name}
                    onChange={(e) => {
                      const next = [...data.testimonials];
                      next[i].name = e.target.value;
                      update(["testimonials"], next);
                    }}
                  />
                  <div className="flex justify-end">
                    <button className="text-xs px-2 py-1 rounded-lg border border-white/10" onClick={() => update(["testimonials"], data.testimonials.filter((_, j) => j !== i))}>Remove</button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-zinc-200">“{t.quote}”</p>
                  <p className="text-sm text-zinc-400 mt-3">— {t.name}</p>
                </>
              )}
            </div>
          ))}
        </div>
        {edit && (
          <div className="max-w-5xl mx-auto px-6 mt-4">
            <button className="text-sm px-3 py-2 rounded-xl border border-white/10 bg-zinc-900/50" onClick={() => update(["testimonials"], [...data.testimonials, { quote: "New review...", name: "Name" }])}>+ Add review</button>
          </div>
        )}
      </section>

      {/* CONTACT */}
      <section id="contact" className="py-24 bg-gradient-to-b from-zinc-900/40 to-zinc-950">
        <SectionTitle kicker="Let’s cook" label="Check a date & get a quote" />
        <form onSubmit={handleInquiry} className="max-w-3xl mx-auto px-6 mt-8 grid md:grid-cols-2 gap-4">
          <input className="bg-zinc-900/60 border border-white/10 rounded-xl px-4 py-3 text-zinc-100" name="name" placeholder="Your name" required />
          <input className="bg-zinc-900/60 border border-white/10 rounded-xl px-4 py-3 text-zinc-100" name="email" type="email" placeholder="Email" required />
          <input className="bg-zinc-900/60 border border-white/10 rounded-xl px-4 py-3 text-zinc-100" name="date" type="text" placeholder="Preferred date" />
          <input className="bg-zinc-900/60 border border-white/10 rounded-xl px-4 py-3 text-zinc-100" name="guests" type="number" placeholder="# of guests" />
          <textarea className="md:col-span-2 bg-zinc-900/60 border border-white/10 rounded-xl px-4 py-3 text-zinc-100 min-h-[120px]" name="message" placeholder="Dietary needs, vibe, dishes you’re craving…" />
          <div className="md:col-span-2 flex items-center justify-between">
            {edit ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-400">Contact email:</span>
                <input
                  className="bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm"
                  value={data.contact.email}
                  onChange={(e) => update(["contact", "email"], e.target.value)}
                />
              </div>
            ) : (
              <p className="text-xs text-zinc-400">Or email <a className="underline" href={`mailto:${data.contact.email}`}>{data.contact.email}</a></p>
            )}
            <button type="submit" className="px-5 py-3 rounded-2xl bg-white text-zinc-900 font-medium shadow hover:translate-y-[-1px] transition">Send inquiry</button>
          </div>
        </form>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-zinc-400 text-sm">© {new Date().getFullYear()} {data.brand} – Personal Chef</p>
          <div className="flex items-center gap-4 text-sm text-zinc-400">
            <a href="#services" className="hover:text-white">Pricing</a>
            <span>•</span>
            <a href="#contact" className="hover:text-white">Book</a>
            <span>•</span>
            <a href="#about" className="hover:text-white">About</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
