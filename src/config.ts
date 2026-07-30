/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Play,
  MessageSquare,
  Heart,
  Send,
  MessageCircle,
  Bookmark,
  Volume2,
  VolumeX,
} from "lucide-react";

import { CONFIG } from "../config";
import { handleWhatsAppClickTrack } from "../lib/tracking";

interface VideoEmbedInfo {
  type: "youtube" | "instagram" | "vimeo" | "html5";
  embedUrl?: string;
  videoUrl?: string;
}

/**
 * Resolve arquivos locais considerando o BASE_URL do Vite.
 *
 * Funciona tanto em:
 * /media/videos/artist-video.mp4
 *
 * quanto em sites hospedados em subpastas, por exemplo:
 * /la-torre-rardicore-v2/media/videos/artist-video.mp4
 */
function resolveLocalAssetUrl(rawUrl: string): string {
  const trimmedUrl = rawUrl.trim();

  if (
    trimmedUrl.startsWith("http://") ||
    trimmedUrl.startsWith("https://")
  ) {
    return trimmedUrl;
  }

  const cleanPath = trimmedUrl
    .replace(/^\/?public\//, "")
    .replace(/^\/+/, "");

  const baseUrl = import.meta.env.BASE_URL || "/";

  return `${baseUrl}${cleanPath}`;
}

function parseVideoUrl(rawUrl: string): VideoEmbedInfo {
  if (!rawUrl) {
    return {
      type: "html5",
      videoUrl: "",
    };
  }

  const url = rawUrl.trim();

  /*
   * YouTube:
   * - youtube.com/watch?v=...
   * - youtube.com/shorts/...
   * - youtu.be/...
   * - youtube.com/embed/...
   */
  if (url.includes("youtube.com") || url.includes("youtu.be")) {
    let videoId = "";

    if (url.includes("shorts/")) {
      videoId =
        url.split("shorts/")[1]?.split("?")[0]?.split("/")[0] || "";
    } else if (url.includes("youtu.be/")) {
      videoId =
        url.split("youtu.be/")[1]?.split("?")[0]?.split("/")[0] || "";
    } else if (url.includes("watch?v=")) {
      videoId =
        url.split("watch?v=")[1]?.split("&")[0]?.split("#")[0] || "";
    } else if (url.includes("embed/")) {
      videoId =
        url.split("embed/")[1]?.split("?")[0]?.split("/")[0] || "";
    }

    if (videoId) {
      return {
        type: "youtube",
        embedUrl:
          `https://www.youtube-nocookie.com/embed/${videoId}` +
          "?autoplay=1&rel=0&playsinline=1",
      };
    }
  }

  /*
   * Instagram:
   * - instagram.com/reel/...
   * - instagram.com/p/...
   */
  if (
    url.includes("instagram.com/reel/") ||
    url.includes("instagram.com/p/")
  ) {
    const parts = url.split("/");
    const contentIndex = parts.findIndex(
      (part) => part === "reel" || part === "p",
    );

    if (contentIndex !== -1 && parts[contentIndex + 1]) {
      const code = parts[contentIndex + 1];

      return {
        type: "instagram",
        embedUrl: `https://www.instagram.com/p/${code}/embed`,
      };
    }
  }

  /*
   * Vimeo
   */
  if (url.includes("vimeo.com")) {
    const vimeoId = url
      .split("vimeo.com/")[1]
      ?.split("?")[0]
      ?.split("/")[0];

    if (vimeoId) {
      return {
        type: "vimeo",
        embedUrl:
          `https://player.vimeo.com/video/${vimeoId}` +
          "?autoplay=1&playsinline=1",
      };
    }
  }

  /*
   * Arquivo MP4 local ou URL direta de vídeo.
   */
  return {
    type: "html5",
    videoUrl: resolveLocalAssetUrl(url),
  };
}

export default function ArtistVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);

  /*
   * Começa sem som para aumentar a compatibilidade em celulares.
   * O usuário pode ativar o som pelo botão.
   */
  const [isMuted, setIsMuted] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [videoError, setVideoError] = useState("");

  const videoInfo = parseVideoUrl(CONFIG.videoUrl);
  const artistPhotoUrl = resolveLocalAssetUrl(CONFIG.djPhotoUrl);

  const handleCtaClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
  ) => {
    const url = handleWhatsAppClickTrack("Artist Video CTA");
    event.currentTarget.href = url;
  };

  const togglePlay = async () => {
    setVideoError("");

    /*
     * Para YouTube, Instagram e Vimeo, o clique monta o iframe.
     */
    if (videoInfo.type !== "html5") {
      setIsPlaying(true);
      return;
    }

    const video = videoRef.current;

    if (!video) {
      setVideoError("O reprodutor de vídeo não foi carregado.");
      return;
    }

    try {
      if (video.paused || video.ended) {
        setIsLoading(true);

        /*
         * Garante que o estado real do elemento combine
         * com o estado visual do botão.
         */
        video.muted = isMuted;

        /*
         * Caso o vídeo tenha terminado, volta para o começo.
         */
        if (video.ended) {
          video.currentTime = 0;
        }

        /*
         * Só considera o vídeo reproduzindo depois que
         * o navegador confirma que o play funcionou.
         */
        await video.play();
      } else {
        video.pause();
      }
    } catch (error) {
      setIsPlaying(false);

      console.error("Erro ao iniciar o vídeo:", error);

      if (error instanceof DOMException) {
        if (error.name === "NotSupportedError") {
          setVideoError(
            "O arquivo existe, mas o formato interno do vídeo não é compatível com este navegador.",
          );
        } else if (error.name === "NotAllowedError") {
          setVideoError(
            "O navegador bloqueou a reprodução. Toque novamente no botão.",
          );
        } else {
          setVideoError(
            `Não foi possível iniciar o vídeo: ${error.message}`,
          );
        }
      } else {
        setVideoError("Não foi possível iniciar o vídeo.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMute = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    const video = videoRef.current;
    const nextMutedState = !isMuted;

    if (video) {
      video.muted = nextMutedState;
    }

    setIsMuted(nextMutedState);
  };

  useEffect(() => {
    if (videoInfo.type !== "html5") {
      return;
    }

    const video = videoRef.current;

    if (!video) {
      return;
    }

    const handlePlay = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setVideoError("");
    };

    const handlePause = () => {
      setIsPlaying(false);
      setIsLoading(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setIsLoading(false);
    };

    const handleWaiting = () => {
      setIsLoading(true);
    };

    const handleCanPlay = () => {
      setIsLoading(false);
    };

    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("ended", handleEnded);
    video.addEventListener("waiting", handleWaiting);
    video.addEventListener("canplay", handleCanPlay);

    video.muted = isMuted;

    /*
     * Solicita o carregamento do arquivo assim que
     * o componente aparecer na página.
     */
    video.load();

    return () => {
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("ended", handleEnded);
      video.removeEventListener("waiting", handleWaiting);
      video.removeEventListener("canplay", handleCanPlay);
    };
  }, [videoInfo.type, videoInfo.videoUrl]);

  const handleVideoError = (
    event: React.SyntheticEvent<HTMLVideoElement>,
  ) => {
    const video = event.currentTarget;
    const error = video.error;

    setIsPlaying(false);
    setIsLoading(false);

    console.error("Erro ao carregar o arquivo de vídeo:", {
      code: error?.code,
      message: error?.message,
      currentSource: video.currentSrc,
      configuredSource: videoInfo.videoUrl,
    });

    switch (error?.code) {
      case MediaError.MEDIA_ERR_NETWORK:
        setVideoError(
          "O vídeo não pôde ser baixado. Verifique se o arquivo foi publicado.",
        );
        break;

      case MediaError.MEDIA_ERR_DECODE:
        setVideoError(
          "O navegador encontrou o vídeo, mas não conseguiu decodificá-lo.",
        );
        break;

      case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
        setVideoError(
          "O formato do vídeo não é compatível ou o arquivo não foi encontrado.",
        );
        break;

      default:
        setVideoError(
          "Não foi possível carregar o vídeo. Verifique o arquivo MP4.",
        );
    }
  };

  return (
    <section className="relative overflow-hidden bg-slate-950 px-4 py-20 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500/5 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-5xl">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-5">
            <div
              role="button"
              tabIndex={0}
              onClick={togglePlay}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  void togglePlay();
                }
              }}
              className="group relative aspect-[9/16] w-full max-w-[290px] cursor-pointer overflow-hidden rounded-3xl border-4 border-slate-800 bg-neutral-950 shadow-[0_0_30px_rgba(239,68,68,0.15)] transition-all duration-300 hover:scale-[1.02] hover:border-red-600/50 sm:max-w-[330px]"
              aria-label={
                isPlaying
                  ? "Pausar vídeo do DJ Zóio"
                  : "Reproduzir vídeo do DJ Zóio"
              }
            >
              {videoInfo.type !== "html5" && isPlaying ? (
                <iframe
                  src={videoInfo.embedUrl}
                  title="Convite do DJ Zóio"
                  className="absolute inset-0 h-full w-full rounded-2xl border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : videoInfo.type !== "html5" ? (
                <img
                  src={artistPhotoUrl}
                  alt="DJ Zóio"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover opacity-60 transition-opacity duration-300"
                />
              ) : (
                <video
                  ref={videoRef}
                  poster={artistPhotoUrl}
                  playsInline
                  muted={isMuted}
                  preload="auto"
                  controls={false}
                  onError={handleVideoError}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                    isPlaying ? "opacity-100" : "opacity-45"
                  }`}
                >
                  <source
                    src={videoInfo.videoUrl}
                    type="video/mp4"
                  />

                  Seu navegador não suporta reprodução de vídeos.
                </video>
              )}

              {!isPlaying && (
                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black via-transparent to-black/80 opacity-90" />
              )}

              <div className="pointer-events-none absolute left-4 right-4 top-4 z-20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full border border-red-500 bg-gradient-to-tr from-yellow-500 via-red-500 to-purple-500 p-[1.5px]">
                    <img
                      src={artistPhotoUrl}
                      alt="DJ Zóio"
                      referrerPolicy="no-referrer"
                      className="h-full w-full rounded-full border border-black object-cover"
                    />
                  </div>

                  <div className="flex flex-col">
                    <span className="flex items-center gap-1 text-[11px] font-bold text-white">
                      djzoio

                      <span
                        className="inline-flex h-2.5 w-2.5 items-center justify-center rounded-full bg-blue-500 text-[6px] font-extrabold text-white"
                        title="Verificado"
                      >
                        ✓
                      </span>
                    </span>

                    <span className="text-[8px] text-slate-300">
                      Curitiba • Original
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-2.5 py-1 text-[9px] font-semibold text-white backdrop-blur-md">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isPlaying
                        ? "animate-pulse bg-red-500"
                        : "bg-white/50"
                    }`}
                  />

                  <span>
                    {isLoading
                      ? "CARREGANDO"
                      : isPlaying
                        ? "REPRODUZINDO"
                        : "VER CONVITE"}
                  </span>
                </div>
              </div>

              {videoInfo.type === "html5" && (
                <button
                  type="button"
                  onClick={toggleMute}
                  className="absolute bottom-4 right-4 z-30 rounded-full border border-white/15 bg-black/70 p-2.5 text-white shadow-md transition-transform hover:bg-black/90 active:scale-90"
                  title={isMuted ? "Ativar som" : "Desativar som"}
                  aria-label={isMuted ? "Ativar som" : "Desativar som"}
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4 text-red-400" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-white" />
                  )}
                </button>
              )}

              {!isPlaying && !videoError && (
                <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center p-4 text-center">
                  <motion.div
                    animate={{
                      scale: [1, 1.05, 1],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 2,
                      ease: "easeInOut",
                    }}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-600/30 transition-transform group-hover:bg-red-500"
                  >
                    <Play className="ml-1 h-6 w-6 fill-white text-white" />
                  </motion.div>

                  <h3 className="mt-4 font-display text-xs font-black uppercase tracking-wider text-white transition-colors group-hover:text-red-400">
                    {isLoading
                      ? "CARREGANDO VÍDEO"
                      : "CLIQUE PARA ASSISTIR"}
                  </h3>

                  <p className="mt-1 max-w-[200px] text-[10px] leading-snug text-slate-300">
                    Assista ao recado oficial do DJ Zóio
                  </p>
                </div>
              )}

              {videoError && (
                <div className="absolute inset-x-4 top-1/2 z-40 -translate-y-1/2 rounded-xl border border-red-500/40 bg-black/90 p-4 text-center shadow-xl">
                  <p className="text-xs font-bold uppercase text-red-400">
                    Não foi possível abrir o vídeo
                  </p>

                  <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
                    {videoError}
                  </p>

                  <p className="mt-3 text-[10px] font-semibold text-white">
                    Clique novamente para tentar.
                  </p>
                </div>
              )}

              {!isPlaying && !videoError && (
                <div className="pointer-events-none absolute bottom-4 left-4 right-14 z-20">
                  <div className="mb-3 flex items-center justify-between border-t border-white/5 pt-3 text-white">
                    <div className="flex items-center gap-3">
                      <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                      <MessageCircle className="h-4 w-4" />
                      <Send className="h-4 w-4" />
                    </div>

                    <Bookmark className="h-4 w-4 text-slate-300" />
                  </div>

                  <div className="text-left text-[10px] text-white">
                    <p className="font-bold">djzoio</p>

                    <p className="mt-0.5 line-clamp-2 leading-relaxed text-slate-300">
                      O RECADO FOI DADO! Dia {CONFIG.shortDateStr} Curitiba
                      vai tremer. Minha despedida oficial do Brasil no La
                      Torre Sport Bar...
                    </p>

                    <p className="mt-1 text-[9px] font-semibold text-red-500">
                      Ver tradução
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center text-center lg:col-span-7 lg:text-left">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-red-500">
              Recado do DJ Zóio
            </span>

            <h2 className="mt-2 font-display text-3xl font-black uppercase tracking-tight text-white sm:text-4xl md:text-5xl">
              O RECADO FOI DADO
            </h2>

            <div className="mx-auto mt-3 h-1 w-20 origin-left bg-red-600 lg:mx-0" />

            <p className="mt-6 text-base leading-relaxed text-slate-300 sm:text-lg">
              Assista ao convite oficial gravado pelo próprio DJ Zóio
              convocando a nação rardicóri de Curitiba. Ele avisa: essa será
              a maior e mais pesada noite de despedida do ano antes de
              embarcar para a Europa.
            </p>

            <p className="mt-4 font-display text-lg font-bold italic text-red-500">
              “Dia {CONFIG.shortDateStr} o La Torre Sport Bar vai tremer. O
              recado foi dado, agora só falta você.”
            </p>

            <div className="mt-10 flex flex-col items-center lg:items-start">
              <a
                onClick={handleCtaClick}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex min-h-[52px] w-full max-w-xs items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-6 py-3.5 font-display text-sm font-black uppercase tracking-wider text-white shadow-lg shadow-red-500/20 transition-all hover:-translate-y-0.5 hover:shadow-red-500/40 active:translate-y-0"
              >
                <MessageSquare className="h-4 w-4" />
                <span>QUERO MEU INGRESSO</span>
              </a>

              <p className="mt-3 text-[11px] font-mono text-slate-400">
                Sem cadastros demorados • Atendimento direto via WhatsApp
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
