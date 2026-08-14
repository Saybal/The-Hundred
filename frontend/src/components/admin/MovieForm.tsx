// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   CircleCheck,
//   Loader2,
//   Plus,
//   Trash2,
//   TriangleAlert,
// } from "lucide-react";
// import {
//   adminApi,
//   moviesApi,
//   type ApiMovie,
//   type MovieFormOptions,
// } from "@/lib/endpoints";
// import { ApiError } from "@/lib/api";

// interface CastRow {
//   actorId: string;
//   characterName: string;
// }
// interface SubtitleRow {
//   language: string;
//   fileUrl: string;
// }
// interface DownloadRow {
//   fileUrl: string;
//   quality: string;
// }

// interface MovieFormProps {
//   mode: "create" | "edit";
//   movie?: ApiMovie;
// }

// function toNumberOrEmpty(v: unknown) {
//   if (v === null || v === undefined || v === "") return "";
//   return String(v);
// }

// export default function MovieForm({ mode, movie }: MovieFormProps) {
//   const router = useRouter();

//   const [options, setOptions] = useState<MovieFormOptions | null>(null);
//   const [optionsError, setOptionsError] = useState<string | null>(null);

//   const [title, setTitle] = useState(movie?.title ?? "");
//   const [synopsis, setSynopsis] = useState(movie?.synopsis ?? "");
//   const [releaseYear, setReleaseYear] = useState(
//     toNumberOrEmpty(movie?.release_year),
//   );
//   const [durationMinutes, setDurationMinutes] = useState(
//     toNumberOrEmpty(movie?.duration_minutes),
//   );
//   const [imdbRating, setImdbRating] = useState(
//     toNumberOrEmpty(movie?.imdb_rating),
//   );
//   const [tmdbRating, setTmdbRating] = useState(
//     toNumberOrEmpty(movie?.tmdb_rating),
//   );
//   const [posterUrl, setPosterUrl] = useState(movie?.poster_url ?? "");
//   const [backdropUrl, setBackdropUrl] = useState(movie?.backdrop_url ?? "");
//   const [industryId, setIndustryId] = useState(
//     toNumberOrEmpty(movie?.industry_id),
//   );
//   const [regionId, setRegionId] = useState(toNumberOrEmpty(movie?.region_id));
//   const [categoryIds, setCategoryIds] = useState<number[]>(
//     movie?.categories?.map((c) => c.id) ?? [],
//   );
//   const [moodIds, setMoodIds] = useState<number[]>(
//     movie?.moods?.map((m) => m.id) ?? [],
//   );
//   const [directorIds, setDirectorIds] = useState<number[]>(
//     movie?.directors?.map((d) => d.id) ?? [],
//   );
//   const [producerIds, setProducerIds] = useState<number[]>(
//     movie?.producers?.map((p) => p.id) ?? [],
//   );
//   const [cast, setCast] = useState<CastRow[]>(
//     movie?.cast?.map((c) => ({
//       actorId: String(c.id),
//       characterName: c.MovieCast?.character_name ?? "",
//     })) ?? [],
//   );

//   const [subtitles, setSubtitles] = useState<SubtitleRow[]>(
//     movie?.subtitles?.map((s) => ({
//       language: s.language,
//       fileUrl: s.file_url,
//     })) ?? [],
//   );
//   const [downloads, setDownloads] = useState<DownloadRow[]>(
//     movie?.downloads?.map((d) => ({
//       fileUrl: d.file_url,
//       quality: d.quality ?? "",
//     })) ?? [],
//   );

//   const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
//   const [formError, setFormError] = useState<string | null>(null);
//   const [success, setSuccess] = useState(false);
//   const [submitting, setSubmitting] = useState(false);

//   useEffect(() => {
//     adminApi
//       .movieFormOptions()
//       .then((res) => setOptions(res.data))
//       .catch((err) =>
//         setOptionsError(
//           err instanceof ApiError
//             ? err.message
//             : "Failed to load form options.",
//         ),
//       );
//   }, []);

//   const toggle = (arr: number[], setArr: (v: number[]) => void, id: number) => {
//     setArr(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
//   };

//   const addCastRow = () =>
//     setCast((c) => [...c, { actorId: "", characterName: "" }]);
//   const removeCastRow = (i: number) =>
//     setCast((c) => c.filter((_, idx) => idx !== i));
//   const updateCastRow = (i: number, patch: Partial<CastRow>) =>
//     setCast((c) =>
//       c.map((row, idx) => (idx === i ? { ...row, ...patch } : row)),
//     );
//   const addSubtitleRow = () =>
//     setSubtitles((s) => [...s, { language: "", fileUrl: "" }]);
//   const removeSubtitleRow = (i: number) =>
//     setSubtitles((s) => s.filter((_, idx) => idx !== i));
//   const updateSubtitleRow = (i: number, patch: Partial<SubtitleRow>) =>
//     setSubtitles((s) =>
//       s.map((row, idx) => (idx === i ? { ...row, ...patch } : row)),
//     );

//   const addDownloadRow = () =>
//     setDownloads((d) => [...d, { fileUrl: "", quality: "" }]);
//   const removeDownloadRow = (i: number) =>
//     setDownloads((d) => d.filter((_, idx) => idx !== i));
//   const updateDownloadRow = (i: number, patch: Partial<DownloadRow>) =>
//     setDownloads((d) =>
//       d.map((row, idx) => (idx === i ? { ...row, ...patch } : row)),
//     );

//   function validate(): Record<string, string> {
//     const errs: Record<string, string> = {};
//     if (!title.trim()) errs.title = "Title is required.";
//     if (
//       releaseYear !== "" &&
//       (Number(releaseYear) < 1888 || Number(releaseYear) > 2100)
//     ) {
//       errs.release_year = "Enter a valid year.";
//     }
//     if (durationMinutes !== "" && Number(durationMinutes) <= 0) {
//       errs.duration_minutes = "Duration must be positive.";
//     }
//     if (
//       imdbRating !== "" &&
//       (Number(imdbRating) < 0 || Number(imdbRating) > 10)
//     ) {
//       errs.imdb_rating = "IMDb rating must be between 0 and 10.";
//     }
//     if (
//       tmdbRating !== "" &&
//       (Number(tmdbRating) < 0 || Number(tmdbRating) > 100)
//     ) {
//       errs.tmdb_rating = "TMDB rating must be between 0 and 100.";
//     }
//     for (const [label, value] of [
//       ["poster_url", posterUrl],
//       ["backdrop_url", backdropUrl],
//     ] as const) {
//       if (value) {
//         try {
//           new URL(value);
//         } catch {
//           errs[label] = "Must be a valid URL.";
//         }
//       }
//     }
//     cast.forEach((row, i) => {
//       if (!row.actorId) errs[`cast_${i}`] = "Select an actor for this row.";
//     });
//     subtitles.forEach((row, i) => {
//       if (!row.language.trim())
//         errs[`subtitle_lang_${i}`] = "Enter a language.";
//       if (!row.fileUrl.trim()) {
//         errs[`subtitle_url_${i}`] = "Enter a subtitle file URL.";
//       } else {
//         try {
//           new URL(row.fileUrl);
//         } catch {
//           errs[`subtitle_url_${i}`] = "Must be a valid URL.";
//         }
//       }
//     });
//     downloads.forEach((row, i) => {
//       if (!row.fileUrl.trim()) {
//         errs[`download_url_${i}`] = "Enter a download file URL.";
//       } else {
//         try {
//           new URL(row.fileUrl);
//         } catch {
//           errs[`download_url_${i}`] = "Must be a valid URL.";
//         }
//       }
//     });
//     return errs;
//   }

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setFormError(null);
//     setSuccess(false);

//     const errs = validate();
//     setFieldErrors(errs);
//     if (Object.keys(errs).length > 0) return;

//     setSubmitting(true);
//     const payload = {
//       title: title.trim(),
//       synopsis: synopsis.trim() || null,
//       release_year: releaseYear === "" ? null : Number(releaseYear),
//       duration_minutes: durationMinutes === "" ? null : Number(durationMinutes),
//       imdb_rating: imdbRating === "" ? null : Number(imdbRating),
//       tmdb_rating: tmdbRating === "" ? null : Number(tmdbRating),
//       poster_url: posterUrl.trim() || null,
//       backdrop_url: backdropUrl.trim() || null,
//       industry_id: industryId === "" ? null : Number(industryId),
//       region_id: regionId === "" ? null : Number(regionId),
//       categoryIds,
//       moodIds,
//       directorIds,
//       producerIds,
//       cast: cast
//         .filter((c) => c.actorId)
//         .map((c) => ({
//           actorId: Number(c.actorId),
//           characterName: c.characterName || null,
//         })),
//       subtitles: subtitles
//         .filter((s) => s.language.trim() && s.fileUrl.trim())
//         .map((s) => ({
//           language: s.language.trim(),
//           file_url: s.fileUrl.trim(),
//         })),
//       downloads: downloads
//         .filter((d) => d.fileUrl.trim())
//         .map((d) => ({
//           file_url: d.fileUrl.trim(),
//           quality: d.quality.trim() || null,
//         })),
//     };

//     try {
//       if (mode === "create") {
//         const res = await moviesApi.create(payload);
//         setSuccess(true);
//         setTimeout(() => router.push(`/admin/movies/${res.data.id}/edit`), 900);
//       } else if (movie) {
//         await moviesApi.update(movie.id, payload);
//         setSuccess(true);
//       }
//     } catch (err) {
//       if (err instanceof ApiError) {
//         setFormError(err.message);
//         const errors = (
//           err.body as { errors?: { field: string; message: string }[] }
//         )?.errors;
//         if (errors) {
//           const mapped: Record<string, string> = {};
//           errors.forEach((e) => {
//             mapped[e.field] = e.message;
//           });
//           setFieldErrors((prev) => ({ ...prev, ...mapped }));
//         }
//       } else {
//         setFormError("Something went wrong submitting the movie.");
//       }
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   if (optionsError) {
//     return (
//       <div className="flex items-center gap-2 text-destructive text-sm p-6 border border-destructive/30 bg-destructive/10 rounded-xl">
//         <TriangleAlert className="w-4 h-4" /> {optionsError}
//       </div>
//     );
//   }

//   if (!options) {
//     return (
//       <div className="flex items-center gap-2 text-muted-foreground p-6">
//         <Loader2 className="w-5 h-5 animate-spin" /> Loading form…
//       </div>
//     );
//   }

//   const inputClass =
//     "w-full bg-secondary border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50";
//   const labelClass =
//     "text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2 block";
//   const errorClass = "text-xs text-destructive mt-1";

//   return (
//     <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
//       {formError && (
//         <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl px-4 py-3 text-sm">
//           <TriangleAlert className="w-4 h-4 shrink-0 mt-0.5" /> {formError}
//         </div>
//       )}
//       {success && (
//         <div className="flex items-start gap-2 bg-primary/10 border border-primary/30 text-primary rounded-xl px-4 py-3 text-sm">
//           <CircleCheck className="w-4 h-4 shrink-0 mt-0.5" />
//           {mode === "create"
//             ? "Movie created! Redirecting to edit page…"
//             : "Changes saved."}
//         </div>
//       )}

//       {/* Basic info */}
//       <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
//         <h3 className="font-bold text-lg">Basic Information</h3>

//         <div>
//           <label className={labelClass}>Title *</label>
//           <input
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//             className={inputClass}
//             placeholder="Neon Horizon"
//           />
//           {fieldErrors.title && (
//             <p className={errorClass}>{fieldErrors.title}</p>
//           )}
//         </div>

//         <div>
//           <label className={labelClass}>Synopsis</label>
//           <textarea
//             value={synopsis}
//             onChange={(e) => setSynopsis(e.target.value)}
//             rows={4}
//             className={inputClass}
//             placeholder="What's this movie about?"
//           />
//         </div>

//         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//           <div>
//             <label className={labelClass}>Release Year</label>
//             <input
//               type="number"
//               value={releaseYear}
//               onChange={(e) => setReleaseYear(e.target.value)}
//               className={inputClass}
//               placeholder="2024"
//             />
//             {fieldErrors.release_year && (
//               <p className={errorClass}>{fieldErrors.release_year}</p>
//             )}
//           </div>
//           <div>
//             <label className={labelClass}>Duration (min)</label>
//             <input
//               type="number"
//               value={durationMinutes}
//               onChange={(e) => setDurationMinutes(e.target.value)}
//               className={inputClass}
//               placeholder="150"
//             />
//             {fieldErrors.duration_minutes && (
//               <p className={errorClass}>{fieldErrors.duration_minutes}</p>
//             )}
//           </div>
//           <div>
//             <label className={labelClass}>IMDb Rating</label>
//             <input
//               type="number"
//               step="0.1"
//               min="0"
//               max="10"
//               value={imdbRating}
//               onChange={(e) => setImdbRating(e.target.value)}
//               className={inputClass}
//               placeholder="8.9"
//             />
//             {fieldErrors.imdb_rating && (
//               <p className={errorClass}>{fieldErrors.imdb_rating}</p>
//             )}
//           </div>
//           <div>
//             <label className={labelClass}>TMDB Rating</label>
//             <input
//               type="number"
//               step="0.1"
//               min="0"
//               max="100"
//               value={tmdbRating}
//               onChange={(e) => setTmdbRating(e.target.value)}
//               className={inputClass}
//               placeholder="92"
//             />
//             {fieldErrors.tmdb_rating && (
//               <p className={errorClass}>{fieldErrors.tmdb_rating}</p>
//             )}
//           </div>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <div>
//             <label className={labelClass}>Poster URL</label>
//             <input
//               value={posterUrl}
//               onChange={(e) => setPosterUrl(e.target.value)}
//               className={inputClass}
//               placeholder="https://…"
//             />
//             {fieldErrors.poster_url && (
//               <p className={errorClass}>{fieldErrors.poster_url}</p>
//             )}
//           </div>
//           <div>
//             <label className={labelClass}>Backdrop URL</label>
//             <input
//               value={backdropUrl}
//               onChange={(e) => setBackdropUrl(e.target.value)}
//               className={inputClass}
//               placeholder="https://…"
//             />
//             {fieldErrors.backdrop_url && (
//               <p className={errorClass}>{fieldErrors.backdrop_url}</p>
//             )}
//           </div>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <div>
//             <label className={labelClass}>Industry</label>
//             <select
//               value={industryId}
//               onChange={(e) => setIndustryId(e.target.value)}
//               className={inputClass}
//             >
//               <option value="">— None —</option>
//               {options.industries.map((i) => (
//                 <option key={i.id} value={i.id}>
//                   {i.name}
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div>
//             <label className={labelClass}>Region</label>
//             <select
//               value={regionId}
//               onChange={(e) => setRegionId(e.target.value)}
//               className={inputClass}
//             >
//               <option value="">— None —</option>
//               {options.regions.map((r) => (
//                 <option key={r.id} value={r.id}>
//                   {r.name}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>

//       {/* Categories & Moods */}
//       <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
//         <h3 className="font-bold text-lg">Categories &amp; Moods</h3>
//         <div>
//           <label className={labelClass}>Categories</label>
//           <div className="flex flex-wrap gap-2">
//             {options.categories.map((c) => (
//               <button
//                 type="button"
//                 key={c.id}
//                 onClick={() => toggle(categoryIds, setCategoryIds, c.id)}
//                 className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${categoryIds.includes(c.id) ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}
//               >
//                 {c.name}
//               </button>
//             ))}
//             {options.categories.length === 0 && (
//               <p className="text-xs text-muted-foreground">
//                 No categories yet — add some on the Categories page.
//               </p>
//             )}
//           </div>
//         </div>
//         <div>
//           <label className={labelClass}>Moods</label>
//           <div className="flex flex-wrap gap-2">
//             {options.moods.map((m) => (
//               <button
//                 type="button"
//                 key={m.id}
//                 onClick={() => toggle(moodIds, setMoodIds, m.id)}
//                 className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${moodIds.includes(m.id) ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}
//               >
//                 {m.name}
//               </button>
//             ))}
//             {options.moods.length === 0 && (
//               <p className="text-xs text-muted-foreground">
//                 No moods yet — add some on the Categories page.
//               </p>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Cast */}
//       <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
//         <div className="flex items-center justify-between">
//           <h3 className="font-bold text-lg">Cast</h3>
//           <button
//             type="button"
//             onClick={addCastRow}
//             className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
//           >
//             <Plus className="w-4 h-4" /> Add cast member
//           </button>
//         </div>
//         {cast.length === 0 && (
//           <p className="text-xs text-muted-foreground">
//             No cast members added.
//           </p>
//         )}
//         {cast.map((row, i) => (
//           <div key={i} className="flex gap-3 items-start">
//             <div className="flex-1">
//               <select
//                 value={row.actorId}
//                 onChange={(e) => updateCastRow(i, { actorId: e.target.value })}
//                 className={inputClass}
//               >
//                 <option value="">— Select actor —</option>
//                 {options.actors.map((a) => (
//                   <option key={a.id} value={a.id}>
//                     {a.name}
//                   </option>
//                 ))}
//               </select>
//               {fieldErrors[`cast_${i}`] && (
//                 <p className={errorClass}>{fieldErrors[`cast_${i}`]}</p>
//               )}
//             </div>
//             <input
//               value={row.characterName}
//               onChange={(e) =>
//                 updateCastRow(i, { characterName: e.target.value })
//               }
//               placeholder="Character name"
//               className={`${inputClass} flex-1`}
//             />
//             <button
//               type="button"
//               onClick={() => removeCastRow(i)}
//               className="p-2.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive transition-all"
//               aria-label="Remove cast row"
//             >
//               <Trash2 className="w-4 h-4" />
//             </button>
//           </div>
//         ))}
//         {options.actors.length === 0 && (
//           <p className="text-xs text-muted-foreground">
//             No actors yet — add some on the Cast &amp; Crew page.
//           </p>
//         )}
//       </div>

//       {/* Subtitles */}
// <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
//   <div className="flex items-center justify-between">
//     <h3 className="font-bold text-lg">Subtitles</h3>
//     <button type="button" onClick={addSubtitleRow} className="flex items-center gap-1 text-xs font-bold text-primary hover:underline">
//       <Plus className="w-4 h-4" /> Add subtitle
//     </button>
//   </div>
//   {subtitles.length === 0 && <p className="text-xs text-muted-foreground">No subtitles added.</p>}
//   {subtitles.map((row, i) => (
//     <div key={i} className="flex gap-3 items-start">
//       <div className="w-40 shrink-0">
//         <input
//           value={row.language}
//           onChange={(e) => updateSubtitleRow(i, { language: e.target.value })}
//           placeholder="Language (e.g. Bangla)"
//           className={inputClass}
//         />
//         {fieldErrors[`subtitle_lang_${i}`] && <p className={errorClass}>{fieldErrors[`subtitle_lang_${i}`]}</p>}
//       </div>
//       <div className="flex-1">
//         <input
//           value={row.fileUrl}
//           onChange={(e) => updateSubtitleRow(i, { fileUrl: e.target.value })}
//           placeholder="Subtitle file URL (.srt/.vtt)"
//           className={inputClass}
//         />
//         {fieldErrors[`subtitle_url_${i}`] && <p className={errorClass}>{fieldErrors[`subtitle_url_${i}`]}</p>}
//       </div>
//       <button type="button" onClick={() => removeSubtitleRow(i)} className="p-2.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive transition-all" aria-label="Remove subtitle row">
//         <Trash2 className="w-4 h-4" />
//       </button>
//     </div>
//   ))}
// </div>

// {/* Downloads */}
// <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
//   <div className="flex items-center justify-between">
//     <h3 className="font-bold text-lg">Download Links</h3>
//     <button type="button" onClick={addDownloadRow} className="flex items-center gap-1 text-xs font-bold text-primary hover:underline">
//       <Plus className="w-4 h-4" /> Add download
//     </button>
//   </div>
//   {downloads.length === 0 && <p className="text-xs text-muted-foreground">No download links added.</p>}
//   {downloads.map((row, i) => (
//     <div key={i} className="flex gap-3 items-start">
//       <div className="flex-1">
//         <input
//           value={row.fileUrl}
//           onChange={(e) => updateDownloadRow(i, { fileUrl: e.target.value })}
//           placeholder="Download file URL"
//           className={inputClass}
//         />
//         {fieldErrors[`download_url_${i}`] && <p className={errorClass}>{fieldErrors[`download_url_${i}`]}</p>}
//       </div>
//       <div className="w-32 shrink-0">
//         <select value={row.quality} onChange={(e) => updateDownloadRow(i, { quality: e.target.value })} className={inputClass}>
//           <option value="">Quality</option>
//           <option value="480p">480p</option>
//           <option value="720p">720p</option>
//           <option value="1080p">1080p</option>
//           <option value="4K">4K</option>
//         </select>
//       </div>
//       <button type="button" onClick={() => removeDownloadRow(i)} className="p-2.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive transition-all" aria-label="Remove download row">
//         <Trash2 className="w-4 h-4" />
//       </button>
//     </div>
//   ))}
// </div>

//       {/* Directors & Producers */}
//       <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
//         <h3 className="font-bold text-lg">Directors &amp; Producers</h3>
//         <div>
//           <label className={labelClass}>Directors</label>
//           <div className="flex flex-wrap gap-2">
//             {options.directors.map((d) => (
//               <button
//                 type="button"
//                 key={d.id}
//                 onClick={() => toggle(directorIds, setDirectorIds, d.id)}
//                 className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${directorIds.includes(d.id) ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}
//               >
//                 {d.name}
//               </button>
//             ))}
//             {options.directors.length === 0 && (
//               <p className="text-xs text-muted-foreground">
//                 No directors yet — add some on the Cast &amp; Crew page.
//               </p>
//             )}
//           </div>
//         </div>
//         <div>
//           <label className={labelClass}>Producers</label>
//           <div className="flex flex-wrap gap-2">
//             {options.producers.map((p) => (
//               <button
//                 type="button"
//                 key={p.id}
//                 onClick={() => toggle(producerIds, setProducerIds, p.id)}
//                 className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${producerIds.includes(p.id) ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}
//               >
//                 {p.name}
//               </button>
//             ))}
//             {options.producers.length === 0 && (
//               <p className="text-xs text-muted-foreground">
//                 No producers yet — add some on the Cast &amp; Crew page.
//               </p>
//             )}
//           </div>
//         </div>
//       </div>

//       <div className="flex items-center gap-4">
//         <button
//           type="submit"
//           disabled={submitting}
//           className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold disabled:opacity-60 flex items-center gap-2"
//         >
//           {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
//           {mode === "create" ? "Create Movie" : "Save Changes"}
//         </button>
//         <button
//           type="button"
//           onClick={() => router.push("/admin/movies")}
//           className="px-8 py-3 rounded-xl border border-border font-bold text-sm hover:bg-muted"
//         >
//           Cancel
//         </button>
//       </div>
//     </form>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, Loader2, Plus, Trash2, TriangleAlert } from "lucide-react";
import {
  adminApi, moviesApi, actorsApi, directorsApi, producersApi,
  type ApiMovie, type MovieFormOptions,
} from "@/lib/endpoints";
import { ApiError } from "@/lib/api";
import SearchableMultiSelect, { type SelectOption } from "@/components/admin/SearchableMultiSelect";

interface CastRow { actorId: string; characterName: string }
interface SubtitleRow { language: string; fileUrl: string }
interface DownloadRow { fileUrl: string; quality: string }

interface MovieFormProps {
  mode: "create" | "edit";
  movie?: ApiMovie;
}

function toNumberOrEmpty(v: unknown) {
  if (v === null || v === undefined || v === "") return "";
  return String(v);
}

export default function MovieForm({ mode, movie }: MovieFormProps) {
  const router = useRouter();

  const [options, setOptions] = useState<MovieFormOptions | null>(null);
  const [optionsError, setOptionsError] = useState<string | null>(null);

  const [title, setTitle] = useState(movie?.title ?? "");
  const [synopsis, setSynopsis] = useState(movie?.synopsis ?? "");
  const [releaseYear, setReleaseYear] = useState(toNumberOrEmpty(movie?.release_year));
  const [durationMinutes, setDurationMinutes] = useState(toNumberOrEmpty(movie?.duration_minutes));
  const [imdbRating, setImdbRating] = useState(toNumberOrEmpty(movie?.imdb_rating));
  const [tmdbRating, setTmdbRating] = useState(toNumberOrEmpty(movie?.tmdb_rating));
  const [posterUrl, setPosterUrl] = useState(movie?.poster_url ?? "");
  const [backdropUrl, setBackdropUrl] = useState(movie?.backdrop_url ?? "");
  const [industryName, setIndustryName] = useState(movie?.Industry?.name ?? "");
  const [regionName, setRegionName] = useState(movie?.Region?.name ?? "");
  const [categoryIds, setCategoryIds] = useState<number[]>(movie?.categories?.map((c) => c.id) ?? []);
  const [moodIds, setMoodIds] = useState<number[]>(movie?.moods?.map((m) => m.id) ?? []);
  const [directorIds, setDirectorIds] = useState<number[]>(movie?.directors?.map((d) => d.id) ?? []);
  const [producerIds, setProducerIds] = useState<number[]>(movie?.producers?.map((p) => p.id) ?? []);
  const [cast, setCast] = useState<CastRow[]>(
    movie?.cast?.map((c) => ({ actorId: String(c.id), characterName: c.MovieCast?.character_name ?? "" })) ?? []
  );
  const [subtitles, setSubtitles] = useState<SubtitleRow[]>(
    movie?.subtitles?.map((s) => ({ language: s.language, fileUrl: s.file_url })) ?? []
  );
  const [downloads, setDownloads] = useState<DownloadRow[]>(
    movie?.downloads?.map((d) => ({ fileUrl: d.file_url, quality: d.quality ?? "" })) ?? []
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    adminApi
      .movieFormOptions()
      .then((res) => setOptions(res.data))
      .catch((err) => setOptionsError(err instanceof ApiError ? err.message : "Failed to load form options."));
  }, []);

  const toggle = (arr: number[], setArr: (v: number[]) => void, id: number) => {
    setArr(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
  };

  const removeCastRow = (i: number) => setCast((c) => c.filter((_, idx) => idx !== i));
  const updateCastRow = (i: number, patch: Partial<CastRow>) =>
    setCast((c) => c.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));

  // Cast is driven by the searchable multi-select below: selecting/deselecting
  // an actor there adds/removes their row here, while preserving whatever
  // character name was already typed for actors that stay selected.
  const castSelectedIds = cast.map((c) => Number(c.actorId)).filter((n) => !Number.isNaN(n));
  const handleCastSelectionChange = (ids: number[]) => {
    setCast((prev) => {
      const prevByActor = new Map(prev.map((r) => [Number(r.actorId), r]));
      return ids.map((id) => prevByActor.get(id) ?? { actorId: String(id), characterName: "" });
    });
  };

  const handleAddActor = async (name: string): Promise<SelectOption | null> => {
    const res = await actorsApi.create({ name });
    const created = { id: res.data.id, name: res.data.name, image: res.data.image ?? null };
    setOptions((prev) => (prev ? { ...prev, actors: [...prev.actors, created] } : prev));
    return created;
  };

  const handleAddDirector = async (name: string): Promise<SelectOption | null> => {
    const res = await directorsApi.create({ name });
    const created = { id: res.data.id, name: res.data.name };
    setOptions((prev) => (prev ? { ...prev, directors: [...prev.directors, created] } : prev));
    return created;
  };

  const handleAddProducer = async (name: string): Promise<SelectOption | null> => {
    const res = await producersApi.create({ name });
    const created = { id: res.data.id, name: res.data.name };
    setOptions((prev) => (prev ? { ...prev, producers: [...prev.producers, created] } : prev));
    return created;
  };

  const addSubtitleRow = () => setSubtitles((s) => [...s, { language: "", fileUrl: "" }]);
  const removeSubtitleRow = (i: number) => setSubtitles((s) => s.filter((_, idx) => idx !== i));
  const updateSubtitleRow = (i: number, patch: Partial<SubtitleRow>) =>
    setSubtitles((s) => s.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));

  const addDownloadRow = () => setDownloads((d) => [...d, { fileUrl: "", quality: "" }]);
  const removeDownloadRow = (i: number) => setDownloads((d) => d.filter((_, idx) => idx !== i));
  const updateDownloadRow = (i: number, patch: Partial<DownloadRow>) =>
    setDownloads((d) => d.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = "Title is required.";
    if (releaseYear !== "" && (Number(releaseYear) < 1888 || Number(releaseYear) > 2100)) {
      errs.release_year = "Enter a valid year.";
    }
    if (durationMinutes !== "" && Number(durationMinutes) <= 0) {
      errs.duration_minutes = "Duration must be positive.";
    }
    if (imdbRating !== "" && (Number(imdbRating) < 0 || Number(imdbRating) > 10)) {
      errs.imdb_rating = "IMDb rating must be between 0 and 10.";
    }
    if (tmdbRating !== "" && (Number(tmdbRating) < 0 || Number(tmdbRating) > 100)) {
      errs.tmdb_rating = "TMDB rating must be between 0 and 100.";
    }
    for (const [label, value] of [["poster_url", posterUrl], ["backdrop_url", backdropUrl]] as const) {
      if (value) {
        try {
          new URL(value);
        } catch {
          errs[label] = "Must be a valid URL.";
        }
      }
    }
    cast.forEach((row, i) => {
      if (!row.actorId) errs[`cast_${i}`] = "Select an actor for this row.";
    });
    subtitles.forEach((row, i) => {
      if (!row.language.trim()) errs[`subtitle_lang_${i}`] = "Enter a language.";
      if (!row.fileUrl.trim()) {
        errs[`subtitle_url_${i}`] = "Enter a subtitle file URL.";
      } else {
        try {
          new URL(row.fileUrl);
        } catch {
          errs[`subtitle_url_${i}`] = "Must be a valid URL.";
        }
      }
    });
    downloads.forEach((row, i) => {
      if (!row.fileUrl.trim()) {
        errs[`download_url_${i}`] = "Enter a download file URL.";
      } else {
        try {
          new URL(row.fileUrl);
        } catch {
          errs[`download_url_${i}`] = "Must be a valid URL.";
        }
      }
    });
    return errs;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccess(false);

    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    const payload = {
      title: title.trim(),
      synopsis: synopsis.trim() || null,
      release_year: releaseYear === "" ? null : Number(releaseYear),
      duration_minutes: durationMinutes === "" ? null : Number(durationMinutes),
      imdb_rating: imdbRating === "" ? null : Number(imdbRating),
      tmdb_rating: tmdbRating === "" ? null : Number(tmdbRating),
      poster_url: posterUrl.trim() || null,
      backdrop_url: backdropUrl.trim() || null,
      industry: industryName.trim() || null,
      region: regionName.trim() || null,
      categoryIds,
      moodIds,
      directorIds,
      producerIds,
      cast: cast.filter((c) => c.actorId).map((c) => ({ actorId: Number(c.actorId), characterName: c.characterName || null })),
      subtitles: subtitles
        .filter((s) => s.language.trim() && s.fileUrl.trim())
        .map((s) => ({ language: s.language.trim(), file_url: s.fileUrl.trim() })),
      downloads: downloads
        .filter((d) => d.fileUrl.trim())
        .map((d) => ({ file_url: d.fileUrl.trim(), quality: d.quality.trim() || null })),
    };

    try {
      if (mode === "create") {
        const res = await moviesApi.create(payload);
        setSuccess(true);
        setTimeout(() => router.push(`/admin/movies/${res.data.id}/edit`), 900);
      } else if (movie) {
        await moviesApi.update(movie.id, payload);
        setSuccess(true);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        const errors = (err.body as { errors?: { field: string; message: string }[] })?.errors;
        if (errors) {
          const mapped: Record<string, string> = {};
          errors.forEach((e) => { mapped[e.field] = e.message; });
          setFieldErrors((prev) => ({ ...prev, ...mapped }));
        }
      } else {
        setFormError("Something went wrong submitting the movie.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (optionsError) {
    return (
      <div className="flex items-center gap-2 text-destructive text-sm p-6 border border-destructive/30 bg-destructive/10 rounded-xl">
        <TriangleAlert className="w-4 h-4" /> {optionsError}
      </div>
    );
  }

  if (!options) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground p-6">
        <Loader2 className="w-5 h-5 animate-spin" /> Loading form…
      </div>
    );
  }

  const inputClass = "w-full bg-secondary border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50";
  const labelClass = "text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2 block";
  const errorClass = "text-xs text-destructive mt-1";

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {formError && (
        <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl px-4 py-3 text-sm">
          <TriangleAlert className="w-4 h-4 shrink-0 mt-0.5" /> {formError}
        </div>
      )}
      {success && (
        <div className="flex items-start gap-2 bg-primary/10 border border-primary/30 text-primary rounded-xl px-4 py-3 text-sm">
          <CircleCheck className="w-4 h-4 shrink-0 mt-0.5" />
          {mode === "create" ? "Movie created! Redirecting to edit page…" : "Changes saved."}
        </div>
      )}

      {/* Basic info */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
        <h3 className="font-bold text-lg">Basic Information</h3>

        <div>
          <label className={labelClass}>Title *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} placeholder="Neon Horizon" />
          {fieldErrors.title && <p className={errorClass}>{fieldErrors.title}</p>}
        </div>

        <div>
          <label className={labelClass}>Synopsis</label>
          <textarea value={synopsis} onChange={(e) => setSynopsis(e.target.value)} rows={4} className={inputClass} placeholder="What's this movie about?" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className={labelClass}>Release Year</label>
            <input type="number" value={releaseYear} onChange={(e) => setReleaseYear(e.target.value)} className={inputClass} placeholder="2024" />
            {fieldErrors.release_year && <p className={errorClass}>{fieldErrors.release_year}</p>}
          </div>
          <div>
            <label className={labelClass}>Duration (min)</label>
            <input type="number" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} className={inputClass} placeholder="150" />
            {fieldErrors.duration_minutes && <p className={errorClass}>{fieldErrors.duration_minutes}</p>}
          </div>
          <div>
            <label className={labelClass}>IMDb Rating</label>
            <input type="number" step="0.1" min="0" max="10" value={imdbRating} onChange={(e) => setImdbRating(e.target.value)} className={inputClass} placeholder="8.9" />
            {fieldErrors.imdb_rating && <p className={errorClass}>{fieldErrors.imdb_rating}</p>}
          </div>
          <div>
            <label className={labelClass}>TMDB Rating</label>
            <input type="number" step="0.1" min="0" max="100" value={tmdbRating} onChange={(e) => setTmdbRating(e.target.value)} className={inputClass} placeholder="92" />
            {fieldErrors.tmdb_rating && <p className={errorClass}>{fieldErrors.tmdb_rating}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Poster URL</label>
            <input value={posterUrl} onChange={(e) => setPosterUrl(e.target.value)} className={inputClass} placeholder="https://…" />
            {fieldErrors.poster_url && <p className={errorClass}>{fieldErrors.poster_url}</p>}
          </div>
          <div>
            <label className={labelClass}>Backdrop URL</label>
            <input value={backdropUrl} onChange={(e) => setBackdropUrl(e.target.value)} className={inputClass} placeholder="https://…" />
            {fieldErrors.backdrop_url && <p className={errorClass}>{fieldErrors.backdrop_url}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Industry</label>
            <input
              value={industryName}
              onChange={(e) => setIndustryName(e.target.value)}
              className={inputClass}
              placeholder="e.g. Hollywood, Bollywood, Dhallywood"
              list="industry-suggestions"
            />
            <datalist id="industry-suggestions">
              {options.industries.map((i) => <option key={i.id} value={i.name} />)}
            </datalist>
          </div>
          <div>
            <label className={labelClass}>Region</label>
            <input
              value={regionName}
              onChange={(e) => setRegionName(e.target.value)}
              className={inputClass}
              placeholder="e.g. United States, Bangladesh"
              list="region-suggestions"
            />
            <datalist id="region-suggestions">
              {options.regions.map((r) => <option key={r.id} value={r.name} />)}
            </datalist>
          </div>
        </div>
      </div>

      {/* Categories & Moods */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
        <h3 className="font-bold text-lg">Categories &amp; Moods</h3>
        <div>
          <label className={labelClass}>Categories</label>
          <div className="flex flex-wrap gap-2">
            {options.categories.map((c) => (
              <button
                type="button"
                key={c.id}
                onClick={() => toggle(categoryIds, setCategoryIds, c.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${categoryIds.includes(c.id) ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}
              >
                {c.name}
              </button>
            ))}
            {options.categories.length === 0 && <p className="text-xs text-muted-foreground">No categories yet — add some on the Categories page.</p>}
          </div>
        </div>
        <div>
          <label className={labelClass}>Moods</label>
          <div className="flex flex-wrap gap-2">
            {options.moods.map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => toggle(moodIds, setMoodIds, m.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${moodIds.includes(m.id) ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}
              >
                {m.name}
              </button>
            ))}
            {options.moods.length === 0 && <p className="text-xs text-muted-foreground">No moods yet — add some on the Categories page.</p>}
          </div>
        </div>
      </div>

      {/* Cast */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-lg">Cast</h3>
        <SearchableMultiSelect
          label="Actors"
          options={options.actors}
          selectedIds={castSelectedIds}
          onChange={handleCastSelectionChange}
          onAddNew={handleAddActor}
          placeholder="Search actors, or type a new name…"
          emptyMessage="No actors yet — start typing to add one."
        />

        {cast.length === 0 && <p className="text-xs text-muted-foreground">No cast members selected.</p>}
        {cast.map((row, i) => {
          const actorName = options.actors.find((a) => String(a.id) === row.actorId)?.name ?? "Unknown actor";
          return (
            <div key={row.actorId || i} className="flex gap-3 items-center">
              <span className="w-40 shrink-0 text-sm font-bold truncate">{actorName}</span>
              <input
                value={row.characterName}
                onChange={(e) => updateCastRow(i, { characterName: e.target.value })}
                placeholder="Character name"
                className={`${inputClass} flex-1`}
              />
              <button type="button" onClick={() => removeCastRow(i)} className="p-2.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive transition-all" aria-label="Remove cast member">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Subtitles */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg">Subtitles</h3>
          <button type="button" onClick={addSubtitleRow} className="flex items-center gap-1 text-xs font-bold text-primary hover:underline">
            <Plus className="w-4 h-4" /> Add subtitle
          </button>
        </div>
        {subtitles.length === 0 && <p className="text-xs text-muted-foreground">No subtitles added.</p>}
        {subtitles.map((row, i) => (
          <div key={i} className="flex gap-3 items-start">
            <div className="w-40 shrink-0">
              <input
                value={row.language}
                onChange={(e) => updateSubtitleRow(i, { language: e.target.value })}
                placeholder="Language (e.g. Bangla)"
                className={inputClass}
              />
              {fieldErrors[`subtitle_lang_${i}`] && <p className={errorClass}>{fieldErrors[`subtitle_lang_${i}`]}</p>}
            </div>
            <div className="flex-1">
              <input
                value={row.fileUrl}
                onChange={(e) => updateSubtitleRow(i, { fileUrl: e.target.value })}
                placeholder="Subtitle file URL (.srt/.vtt)"
                className={inputClass}
              />
              {fieldErrors[`subtitle_url_${i}`] && <p className={errorClass}>{fieldErrors[`subtitle_url_${i}`]}</p>}
            </div>
            <button type="button" onClick={() => removeSubtitleRow(i)} className="p-2.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive transition-all" aria-label="Remove subtitle row">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Downloads */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg">Download Links</h3>
          <button type="button" onClick={addDownloadRow} className="flex items-center gap-1 text-xs font-bold text-primary hover:underline">
            <Plus className="w-4 h-4" /> Add download
          </button>
        </div>
        {downloads.length === 0 && <p className="text-xs text-muted-foreground">No download links added.</p>}
        {downloads.map((row, i) => (
          <div key={i} className="flex gap-3 items-start">
            <div className="flex-1">
              <input
                value={row.fileUrl}
                onChange={(e) => updateDownloadRow(i, { fileUrl: e.target.value })}
                placeholder="Download file URL"
                className={inputClass}
              />
              {fieldErrors[`download_url_${i}`] && <p className={errorClass}>{fieldErrors[`download_url_${i}`]}</p>}
            </div>
            <div className="w-32 shrink-0">
              <select value={row.quality} onChange={(e) => updateDownloadRow(i, { quality: e.target.value })} className={inputClass}>
                <option value="">Quality</option>
                <option value="480p">480p</option>
                <option value="720p">720p</option>
                <option value="1080p">1080p</option>
                <option value="4K">4K</option>
              </select>
            </div>
            <button type="button" onClick={() => removeDownloadRow(i)} className="p-2.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive transition-all" aria-label="Remove download row">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Directors & Producers */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
        <h3 className="font-bold text-lg">Directors &amp; Producers</h3>
        <SearchableMultiSelect
          label="Directors"
          options={options.directors}
          selectedIds={directorIds}
          onChange={setDirectorIds}
          onAddNew={handleAddDirector}
          placeholder="Search directors, or type a new name…"
          emptyMessage="No directors yet — start typing to add one."
        />
        <SearchableMultiSelect
          label="Producers"
          options={options.producers}
          selectedIds={producerIds}
          onChange={setProducerIds}
          onAddNew={handleAddProducer}
          placeholder="Search producers, or type a new name…"
          emptyMessage="No producers yet — start typing to add one."
        />
      </div>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={submitting} className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold disabled:opacity-60 flex items-center gap-2">
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {mode === "create" ? "Create Movie" : "Save Changes"}
        </button>
        <button type="button" onClick={() => router.push("/admin/movies")} className="px-8 py-3 rounded-xl border border-border font-bold text-sm hover:bg-muted">
          Cancel
        </button>
      </div>
    </form>
  );
}
