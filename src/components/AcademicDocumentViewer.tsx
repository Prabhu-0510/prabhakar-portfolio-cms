import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Maximize,
  MoveHorizontal,
  FileText,
  Image as ImageIcon,
  ShieldAlert,
  Eye,
  Lock,
  Download,
  RefreshCw,
} from 'lucide-react';
import { DocumentSlot, ViewableDocumentGroup } from '@/types/portfolio';
import { prefersReducedMotion } from '@/utils/scrollAnimations';
import {
  ViewerFitMode,
  VIEWER_MIN_ZOOM,
  VIEWER_MAX_ZOOM,
  VIEWER_ZOOM_STEP,
  computeResponsivePageDimensions,
  measureTopHeaderOffset,
} from '@/utils/pdfViewerScaling';

interface AcademicDocumentViewerProps {
  documentGroup: ViewableDocumentGroup | null;
  onClose: () => void;
}

interface PdfPageMeta {
  pageNumber: number;
  width: number;
  height: number;
}

interface PdfPageCanvasProps {
  pdfDoc: PDFDocumentProxy;
  pageMeta: PdfPageMeta;
  drawWidth: number;
  drawHeight: number;
  effectiveScale: number;
  viewportEl: HTMLDivElement | null;
  onRenderError: (msg: string) => void;
}

const PdfPageCanvas: React.FC<PdfPageCanvasProps> = ({
  pdfDoc,
  pageMeta,
  drawWidth,
  drawHeight,
  effectiveScale,
  viewportEl,
  onRenderError,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const lastRenderedKeyRef = useRef<string>('');
  const [shouldRender, setShouldRender] = useState(pageMeta.pageNumber === 1);
  const [pageRendering, setPageRendering] = useState(false);

  // Lazy visibility check so multi-page PDFs render smoothly as the user scrolls
  useEffect(() => {
    if (pageMeta.pageNumber === 1) {
      setShouldRender(true);
      return;
    }
    const el = wrapperRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldRender(true);
          }
        }
      },
      {
        root: viewportEl,
        rootMargin: '360px 0px',
        threshold: 0.01,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [pageMeta.pageNumber, viewportEl]);

  useEffect(() => {
    if (!shouldRender || !canvasRef.current) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const renderKey = `${pageMeta.pageNumber}:${effectiveScale.toFixed(3)}:${dpr}`;
    if (lastRenderedKeyRef.current === renderKey) return;

    let cancelled = false;

    const renderPage = async () => {
      try {
        setPageRendering(true);
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
          renderTaskRef.current = null;
        }

        const page = await pdfDoc.getPage(pageMeta.pageNumber);
        if (cancelled || !canvasRef.current) return;

        const viewport = page.getViewport({ scale: effectiveScale });
        const canvas = canvasRef.current;
        canvas.width = Math.max(1, Math.floor(viewport.width * dpr));
        canvas.height = Math.max(1, Math.floor(viewport.height * dpr));
        canvas.style.width = `${drawWidth}px`;
        canvas.style.height = `${drawHeight}px`;

        const transform = dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined;
        const renderTask = page.render({
          canvas,
          viewport,
          transform,
        });
        renderTaskRef.current = renderTask;

        await renderTask.promise;
        if (!cancelled) {
          lastRenderedKeyRef.current = renderKey;
          renderTaskRef.current = null;
          setPageRendering(false);
        }
      } catch (err) {
        if (
          err &&
          typeof err === 'object' &&
          'name' in err &&
          (err as { name: string }).name === 'RenderingCancelledException'
        ) {
          return;
        }
        if (!cancelled) {
          setPageRendering(false);
          onRenderError('Unable to render one or more pages of this document.');
        }
      }
    };

    void renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [pdfDoc, pageMeta.pageNumber, effectiveScale, drawWidth, drawHeight, shouldRender, onRenderError]);

  return (
    <div
      ref={wrapperRef}
      data-pdf-page={pageMeta.pageNumber}
      style={{ width: `${drawWidth}px`, height: `${drawHeight}px` }}
      className="relative mx-auto shrink-0 rounded-lg border border-surface-border bg-white shadow-2xl overflow-hidden"
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas
        ref={canvasRef}
        style={{ width: `${drawWidth}px`, height: `${drawHeight}px` }}
        className="block pointer-events-none select-none"
        aria-label={`Page ${pageMeta.pageNumber}`}
      />
      {pageRendering && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-surface/20"
          aria-hidden="true"
        >
          <span className="h-5 w-5 rounded-full border-2 border-accent-secondary border-t-transparent animate-spin" />
        </div>
      )}
    </div>
  );
};

/**
 * Controlled View-Only Document & Certificate Viewer.
 *
 * - Rendered via React Portal into document.body to eliminate fixed-header stacking issues.
 * - Dynamically measures top fixed/sticky header offset & mobile safe areas.
 * - Defaults to FIT PAGE scaling, supports FIT WIDTH, multi-page vertical scrolling,
 *   ResizeObserver recalculation, and portrait/landscape preservation without clipping.
 */
export const AcademicDocumentViewer: React.FC<AcademicDocumentViewerProps> = ({
  documentGroup,
  onClose,
}) => {
  const [activeDocIndex, setActiveDocIndex] = useState(0);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [pdfPagesMeta, setPdfPagesMeta] = useState<PdfPageMeta[]>([]);
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [fitMode, setFitMode] = useState<ViewerFitMode>('fit-page');
  const [zoom, setZoom] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isMissingDoc, setIsMissingDoc] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [headerOffset, setHeaderOffset] = useState(0);
  const [viewportSize, setViewportSize] = useState({ width: 800, height: 600 });
  const [retryNonce, setRetryNonce] = useState(0);

  const modalContainerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const imageCanvasRef = useRef<HTMLCanvasElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const programmaticScrollRef = useRef(false);
  const scrollTimerRef = useRef<number | null>(null);

  const reducedMotion = useMemo(() => prefersReducedMotion(), []);
  const documents: DocumentSlot[] = documentGroup?.documents ?? [];
  const activeDoc = documents[activeDocIndex] ?? null;
  const hasRenderableMedia = Boolean((pdfDoc && pdfPagesMeta.length > 0) || loadedImage);

  // Reset state whenever a different document group opens
  useEffect(() => {
    setActiveDocIndex(0);
    setCurrentPage(1);
    setFitMode('fit-page');
    setZoom(1);
    setPdfDoc(null);
    setPdfPagesMeta([]);
    setLoadedImage(null);
    setNumPages(0);
    setIsMissingDoc(false);
    setErrorMessage(null);
  }, [documentGroup?.id]);

  const isOpen = Boolean(documentGroup);

  // Body scroll lock, initial focus & focus restoration
  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
      previousFocusRef.current = null;
    };
  }, [isOpen]);

  // Dynamically measure fixed/sticky header height so viewer always sits cleanly below header
  useEffect(() => {
    if (!documentGroup) return;

    const updateHeaderOffset = () => {
      const next = measureTopHeaderOffset(isFullscreen);
      setHeaderOffset((prev) => (prev === next ? prev : next));
    };

    updateHeaderOffset();

    const headerEl = document.querySelector('header');
    let headerObserver: ResizeObserver | null = null;
    if (headerEl && typeof ResizeObserver !== 'undefined') {
      headerObserver = new ResizeObserver(updateHeaderOffset);
      headerObserver.observe(headerEl);
    }

    window.addEventListener('resize', updateHeaderOffset, { passive: true });
    window.addEventListener('orientationchange', updateHeaderOffset);
    window.addEventListener('scroll', updateHeaderOffset, { passive: true });

    return () => {
      headerObserver?.disconnect();
      window.removeEventListener('resize', updateHeaderOffset);
      window.removeEventListener('orientationchange', updateHeaderOffset);
      window.removeEventListener('scroll', updateHeaderOffset);
    };
  }, [documentGroup, isFullscreen]);

  // Observe canvas viewport dimensions for responsive FIT PAGE / FIT WIDTH scaling
  useEffect(() => {
    if (!documentGroup) return;
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const nextW = el.clientWidth;
      const nextH = el.clientHeight;
      if (nextW <= 0 || nextH <= 0) return;
      setViewportSize((prev) =>
        Math.abs(prev.width - nextW) <= 1 && Math.abs(prev.height - nextH) <= 1
          ? prev
          : { width: nextW, height: nextH }
      );
    };

    updateSize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(el);
    }

    window.addEventListener('resize', updateSize, { passive: true });
    window.addEventListener('orientationchange', updateSize);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('orientationchange', updateSize);
    };
  }, [documentGroup, isFullscreen, isLoading, hasRenderableMedia]);

  // Sync fullscreen state with browser Fullscreen API
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const scrollToPage = useCallback(
    (targetPage: number) => {
      const clamped = Math.max(1, Math.min(numPages || 1, targetPage));
      setCurrentPage(clamped);

      const container = viewportRef.current;
      if (!container) return;
      const pageEl = container.querySelector<HTMLElement>(`[data-pdf-page="${clamped}"]`);
      if (!pageEl) return;

      programmaticScrollRef.current = true;
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
      pageEl.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
      scrollTimerRef.current = window.setTimeout(() => {
        programmaticScrollRef.current = false;
      }, 450);
    },
    [numPages, reducedMotion]
  );

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
    };
  }, []);

  // Deterrent keyboard handling + Escape + page navigation
  useEffect(() => {
    if (!documentGroup) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
        return;
      }

      if (e.key === 'Tab' && modalContainerRef.current) {
        const focusables = Array.from(
          modalContainerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && (document.activeElement === first || !modalContainerRef.current.contains(document.activeElement))) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && (document.activeElement === last || !modalContainerRef.current.contains(document.activeElement))) {
            e.preventDefault();
            first.focus();
          }
        }
      }

      if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        e.stopPropagation();
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && ['s', 'i'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        e.stopPropagation();
      }

      if (e.key === 'ArrowRight' && numPages > 1) {
        scrollToPage(currentPage + 1);
      } else if (e.key === 'ArrowLeft' && numPages > 1) {
        scrollToPage(currentPage - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [documentGroup, onClose, numPages, currentPage, scrollToPage]);

  // Load PDF or Image document when activeDoc changes
  useEffect(() => {
    if (!documentGroup || !activeDoc) return;

    let cancelled = false;
    const abortController = new AbortController();
    let loadedProxy: PDFDocumentProxy | null = null;
    let loadingTaskRef: { destroy: () => Promise<void> } | null = null;
    let objectUrl: string | null = null;

    const loadDocument = async () => {
      setPdfDoc(null);
      setPdfPagesMeta([]);
      setLoadedImage(null);
      setNumPages(0);
      setCurrentPage(1);
      setErrorMessage(null);

      if (!activeDoc.uploaded) {
        setIsMissingDoc(true);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setIsMissingDoc(false);

      try {
        const fetchOptions: RequestInit = activeDoc.filePath.startsWith('blob:')
          ? { signal: abortController.signal }
          : { cache: 'no-store', signal: abortController.signal };
        const response = await fetch(activeDoc.filePath, fetchOptions);
        if (!response.ok) {
          if (!cancelled) {
            setIsMissingDoc(true);
            setIsLoading(false);
          }
          return;
        }

        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('text/html')) {
          if (!cancelled) {
            setIsMissingDoc(true);
            setIsLoading(false);
          }
          return;
        }

        const buffer = await response.arrayBuffer();
        if (cancelled) return;
        const bytes = new Uint8Array(buffer);

        if (activeDoc.fileType === 'image') {
          const blob = new Blob([bytes], { type: contentType || 'image/jpeg' });
          objectUrl = URL.createObjectURL(blob);
          const img = new Image();
          img.onload = () => {
            if (objectUrl) {
              URL.revokeObjectURL(objectUrl);
              objectUrl = null;
            }
            if (!cancelled) {
              setLoadedImage(img);
              setNumPages(1);
              setCurrentPage(1);
              setIsLoading(false);
            }
          };
          img.onerror = () => {
            if (objectUrl) {
              URL.revokeObjectURL(objectUrl);
              objectUrl = null;
            }
            if (!cancelled) {
              setErrorMessage('Unable to decode this image record.');
              setIsLoading(false);
            }
          };
          img.src = objectUrl;
          return;
        }

        // PDF validation (%PDF- magic bytes)
        const isPdfHeader =
          bytes.length >= 5 &&
          bytes[0] === 0x25 &&
          bytes[1] === 0x50 &&
          bytes[2] === 0x44 &&
          bytes[3] === 0x46 &&
          bytes[4] === 0x2d;

        if (!isPdfHeader) {
          if (!cancelled) {
            setIsMissingDoc(true);
            setIsLoading(false);
          }
          return;
        }

        const [pdfjsLib, workerUrlModule] = await Promise.all([
          import('pdfjs-dist'),
          import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
        ]);

        if (cancelled) return;
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrlModule.default;

        const loadingTask = pdfjsLib.getDocument({
          data: bytes,
          disableAutoFetch: true,
          disableStream: true,
        });
        loadingTaskRef = loadingTask;

        loadedProxy = await loadingTask.promise;

        if (cancelled) {
          await loadedProxy.cleanup().catch(() => {});
          await loadingTask.destroy().catch(() => {});
          return;
        }

        const metas: PdfPageMeta[] = [];
        for (let pageNumber = 1; pageNumber <= loadedProxy.numPages; pageNumber++) {
          const page = await loadedProxy.getPage(pageNumber);
          if (cancelled) {
            await loadedProxy.cleanup().catch(() => {});
            await loadingTask.destroy().catch(() => {});
            return;
          }
          const vp = page.getViewport({ scale: 1 });
          metas.push({
            pageNumber,
            width: vp.width,
            height: vp.height,
          });
        }

        setPdfDoc(loadedProxy);
        setPdfPagesMeta(metas);
        setNumPages(loadedProxy.numPages);
        setCurrentPage(1);
        setIsLoading(false);
      } catch {
        if (!cancelled) {
          setErrorMessage(
            'Unable to load or parse this document. It may be corrupted or unavailable.'
          );
          setIsLoading(false);
        }
      }
    };

    void loadDocument();

    return () => {
      cancelled = true;
      abortController.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      if (loadedProxy) {
        loadedProxy.cleanup().catch(() => {});
      }
      if (loadingTaskRef) {
        loadingTaskRef.destroy().catch(() => {});
      }
    };
  }, [documentGroup, activeDoc, retryNonce]);

  const paddingX = viewportSize.width < 640 ? 20 : 36;
  const paddingY = viewportSize.width < 640 ? 20 : 36;

  const computedPdfPages = useMemo(() => {
    return pdfPagesMeta.map((meta) => {
      const dims = computeResponsivePageDimensions({
        naturalWidth: meta.width,
        naturalHeight: meta.height,
        containerWidth: viewportSize.width,
        containerHeight: viewportSize.height,
        fitMode,
        zoom,
        paddingX,
        paddingY,
      });
      return { meta, dims };
    });
  }, [pdfPagesMeta, viewportSize.width, viewportSize.height, fitMode, zoom, paddingX, paddingY]);

  const computedImageDims = useMemo(() => {
    if (!loadedImage) return null;
    return computeResponsivePageDimensions({
      naturalWidth: loadedImage.naturalWidth,
      naturalHeight: loadedImage.naturalHeight,
      containerWidth: viewportSize.width,
      containerHeight: viewportSize.height,
      fitMode,
      zoom,
      paddingX,
      paddingY,
    });
  }, [loadedImage, viewportSize.width, viewportSize.height, fitMode, zoom, paddingX, paddingY]);

  // Render image record onto DPR-crisp canvas
  useEffect(() => {
    if (!loadedImage || !computedImageDims || !imageCanvasRef.current) return;
    const canvas = imageCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { drawWidth, drawHeight } = computedImageDims;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.max(1, Math.floor(drawWidth * dpr));
    canvas.height = Math.max(1, Math.floor(drawHeight * dpr));
    canvas.style.width = `${drawWidth}px`;
    canvas.style.height = `${drawHeight}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, drawWidth, drawHeight);
    ctx.drawImage(loadedImage, 0, 0, drawWidth, drawHeight);
  }, [loadedImage, computedImageDims]);

  // Track active page while user scrolls vertically through multi-page PDFs
  useEffect(() => {
    const container = viewportRef.current;
    if (!container || computedPdfPages.length <= 1) return;

    const pageNodes = Array.from(
      container.querySelectorAll<HTMLElement>('[data-pdf-page]')
    );
    if (pageNodes.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const ratios = new Map<number, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        if (programmaticScrollRef.current) return;
        for (const entry of entries) {
          const pageNum = Number(entry.target.getAttribute('data-pdf-page'));
          if (pageNum) {
            ratios.set(pageNum, entry.intersectionRatio);
          }
        }
        let bestPage: number | null = null;
        let bestRatio = 0;
        ratios.forEach((ratio, pageNum) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestPage = pageNum;
          }
        });
        if (bestRatio > 0 && bestPage !== null) {
          const nextPage = bestPage;
          setCurrentPage((prev) => (prev === nextPage ? prev : nextPage));
        }
      },
      {
        root: container,
        threshold: [0.15, 0.4, 0.65, 0.9],
      }
    );

    pageNodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [computedPdfPages.length]);

  const handleToggleFullscreen = useCallback(async () => {
    const el = modalContainerRef.current;
    if (!el) return;

    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }, []);

  const handleResetView = useCallback(() => {
    setFitMode('fit-page');
    setZoom(1);
  }, []);

  if (!documentGroup || typeof document === 'undefined') return null;

  const isCustomZoom = zoom !== 1 || fitMode !== 'fit-page';
  const availWidth = Math.max(140, viewportSize.width - paddingX);
  const needsHorizontalScroll =
    (computedImageDims ? computedImageDims.drawWidth > availWidth : false) ||
    computedPdfPages.some((p) => p.dims.drawWidth > availWidth);

  const overlayStyle: React.CSSProperties = isFullscreen
    ? { padding: 0 }
    : {
        paddingTop: `calc(${headerOffset}px + env(safe-area-inset-top, 0px) + 8px)`,
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)',
        paddingLeft: 'calc(env(safe-area-inset-left, 0px) + 8px)',
        paddingRight: 'calc(env(safe-area-inset-right, 0px) + 8px)',
      };

  const dialogStyle: React.CSSProperties = isFullscreen
    ? { height: '100dvh', maxHeight: '100dvh' }
    : {
        height: `calc(100dvh - ${headerOffset}px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 16px)`,
        maxHeight: `calc(100dvh - ${headerOffset}px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 16px)`,
      };

  const modalContent = (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-black/85 backdrop-blur-md select-none document-viewer-protected"
      style={overlayStyle}
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-viewer-title"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalContainerRef}
        style={dialogStyle}
        className={`relative flex flex-col overflow-hidden border border-surface-border bg-background shadow-2xl ${
          reducedMotion ? '' : 'transition-all duration-200'
        } ${isFullscreen ? 'w-full rounded-none border-0' : 'w-full max-w-5xl rounded-2xl'}`}
      >
        {/* Top Viewer Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-surface-border bg-surface px-3 py-2.5 sm:px-6 sm:py-3">
          <div className="min-w-0 flex flex-1 items-center gap-2.5 sm:gap-3">
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg border border-accent-secondary/40 bg-accent-secondary/10 text-accent-secondary">
              <Eye className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-accent-secondary">
                <span className="truncate">{documentGroup.groupLabel}</span>
                <span className="text-text-muted">&bull;</span>
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <Lock className="h-2.5 w-2.5" />
                  <span>{activeDoc?.allowDownload ? 'Preview Mode' : 'View-Only'}</span>
                </span>
              </div>
              <h3
                id="doc-viewer-title"
                className="truncate text-xs font-bold text-text-primary sm:text-base"
              >
                {documentGroup.title}
              </h3>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-surface-border bg-surface-muted px-2.5 sm:px-3 font-mono text-xs text-text-secondary transition-colors hover:border-accent-secondary/50 hover:text-text-primary cursor-pointer"
              aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5 text-accent-secondary" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 text-accent-secondary" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? 'Exit Full' : 'Full Screen'}
              </span>
            </button>

            {activeDoc?.allowDownload && activeDoc?.filePath && (
              <a
                href={activeDoc.filePath}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-accent-secondary/50 bg-accent-secondary/10 px-2.5 sm:px-3 font-mono text-xs text-accent-secondary transition-colors hover:bg-accent-secondary hover:text-background"
                aria-label="Download permitted document"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Download</span>
              </a>
            )}

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-surface-border bg-surface-muted px-2.5 sm:px-3 font-mono text-xs text-text-secondary transition-colors hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
              aria-label="Close document viewer"
            >
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>
        </div>

        {/* Document Slot Selector Tabs */}
        {documents.length > 0 && (
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-surface-border/80 bg-surface/60 px-3 py-2 sm:px-6 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2" role="tablist" aria-label="Available Documents">
              {documents.map((doc, idx) => {
                const isSelected = idx === activeDocIndex;
                const Icon = doc.fileType === 'image' ? ImageIcon : FileText;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveDocIndex(idx);
                      setCurrentPage(1);
                      setFitMode('fit-page');
                      setZoom(1);
                    }}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] sm:text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'border-accent-secondary/60 bg-accent-secondary/15 text-accent-secondary font-semibold'
                        : 'border-surface-border bg-surface-muted/60 text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{doc.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Responsive Viewer Controls Toolbar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-surface-border/60 bg-surface-muted/40 px-3 py-2 sm:px-6 font-mono text-xs">
          {/* Page Navigation */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!hasRenderableMedia || currentPage <= 1}
              onClick={() => scrollToPage(currentPage - 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-surface-border bg-surface text-text-secondary transition-colors hover:border-accent-secondary/50 hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[60px] sm:min-w-[84px] text-center text-[11px] text-text-secondary">
              {numPages > 0 ? `${currentPage} / ${numPages}` : '0 / 0'}
            </span>
            <button
              type="button"
              disabled={!hasRenderableMedia || currentPage >= numPages}
              onClick={() => scrollToPage(currentPage + 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-surface-border bg-surface text-text-secondary transition-colors hover:border-accent-secondary/50 hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Fit Mode & Zoom Controls */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              disabled={!hasRenderableMedia}
              onClick={() => {
                setFitMode('fit-page');
                setZoom(1);
              }}
              aria-pressed={fitMode === 'fit-page'}
              aria-label="Fit page"
              className={`inline-flex h-8 items-center gap-1 rounded border px-2 sm:px-2.5 text-[11px] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                fitMode === 'fit-page'
                  ? 'border-accent-secondary/70 bg-accent-secondary/15 text-accent-secondary font-semibold'
                  : 'border-surface-border bg-surface text-text-secondary hover:border-accent-secondary/50 hover:text-text-primary'
              }`}
            >
              <Maximize className="h-3 w-3" />
              <span>Fit Page</span>
            </button>

            <button
              type="button"
              disabled={!hasRenderableMedia}
              onClick={() => {
                setFitMode('fit-width');
                setZoom(1);
              }}
              aria-pressed={fitMode === 'fit-width'}
              aria-label="Fit width"
              className={`inline-flex h-8 items-center gap-1 rounded border px-2 sm:px-2.5 text-[11px] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                fitMode === 'fit-width'
                  ? 'border-accent-secondary/70 bg-accent-secondary/15 text-accent-secondary font-semibold'
                  : 'border-surface-border bg-surface text-text-secondary hover:border-accent-secondary/50 hover:text-text-primary'
              }`}
            >
              <MoveHorizontal className="h-3 w-3" />
              <span>Fit Width</span>
            </button>

            <button
              type="button"
              disabled={!hasRenderableMedia || zoom <= VIEWER_MIN_ZOOM}
              onClick={() =>
                setZoom((z) =>
                  Math.max(VIEWER_MIN_ZOOM, Number((z - VIEWER_ZOOM_STEP).toFixed(2)))
                )
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-surface-border bg-surface text-text-secondary transition-colors hover:border-accent-secondary/50 hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>

            <span className="min-w-[40px] sm:min-w-[46px] text-center text-[11px] font-semibold text-text-primary">
              {Math.round(zoom * 100)}%
            </span>

            <button
              type="button"
              disabled={!hasRenderableMedia || zoom >= VIEWER_MAX_ZOOM}
              onClick={() =>
                setZoom((z) =>
                  Math.min(VIEWER_MAX_ZOOM, Number((z + VIEWER_ZOOM_STEP).toFixed(2)))
                )
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-surface-border bg-surface text-text-secondary transition-colors hover:border-accent-secondary/50 hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              disabled={!hasRenderableMedia || !isCustomZoom}
              onClick={handleResetView}
              className="inline-flex h-8 items-center gap-1 rounded border border-surface-border bg-surface px-2 sm:px-2.5 text-[11px] text-text-secondary transition-colors hover:border-accent-secondary/50 hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Reset zoom"
            >
              <RotateCcw className="h-3 w-3" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        {/* Canvas Scroll Viewport Area */}
        <div
          ref={viewportRef}
          className={`relative flex-1 min-h-0 overflow-y-auto bg-[#050609] p-2 sm:p-4 flex flex-col ${
            needsHorizontalScroll ? 'items-start overflow-x-auto' : 'items-center overflow-x-hidden'
          }`}
          onContextMenu={(e) => e.preventDefault()}
        >
          {isLoading ? (
            <div className="my-auto mx-auto flex flex-col items-center justify-center gap-3 text-center">
              <span className="h-8 w-8 rounded-full border-2 border-accent-secondary border-t-transparent animate-spin" />
              <p className="font-mono text-xs text-text-secondary">
                Rendering document...
              </p>
            </div>
          ) : isMissingDoc ? (
            <div className="my-auto mx-auto max-w-md rounded-xl border border-surface-border bg-surface p-6 sm:p-8 text-center shadow-card">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-accent-primary/40 bg-accent-primary/10 text-accent-primary">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <p className="font-mono text-xs uppercase tracking-wider text-accent-secondary">
                {activeDoc?.category ?? 'Verified Record'}
              </p>
              <h4 className="mt-2 text-base font-bold text-text-primary">
                Document not uploaded yet.
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                The verified{' '}
                <span className="text-text-primary font-medium">{activeDoc?.title}</span> for{' '}
                <span className="text-text-primary font-medium">{documentGroup.title}</span> has
                not been uploaded yet.
              </p>
              <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface-muted px-3 py-1 font-mono text-[10px] text-text-muted">
                <Lock className="h-3 w-3 text-accent-secondary" />
                <span>View-Only Protected Slot</span>
              </div>
            </div>
          ) : errorMessage ? (
            <div className="my-auto mx-auto max-w-md rounded-xl border border-rose-500/30 bg-surface p-6 text-center space-y-3">
              <p className="font-mono text-xs font-semibold text-rose-300">Viewer Notice</p>
              <p className="text-xs text-text-secondary">{errorMessage}</p>
              <button
                type="button"
                onClick={() => setRetryNonce((n) => n + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-accent-secondary/50 bg-accent-secondary/10 px-3 py-1.5 font-mono text-xs text-accent-secondary hover:bg-accent-secondary hover:text-background cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : loadedImage && computedImageDims ? (
            <div
              style={{
                width: `${computedImageDims.drawWidth}px`,
                height: `${computedImageDims.drawHeight}px`,
              }}
              className="relative my-auto mx-auto shrink-0 rounded-lg border border-surface-border bg-white shadow-2xl overflow-hidden"
              onContextMenu={(e) => e.preventDefault()}
            >
              <canvas
                ref={imageCanvasRef}
                style={{
                  width: `${computedImageDims.drawWidth}px`,
                  height: `${computedImageDims.drawHeight}px`,
                }}
                className="block pointer-events-none select-none"
                aria-label={`${activeDoc?.title ?? 'Document'} Image`}
              />
            </div>
          ) : (
            <div className="my-auto flex w-full flex-col items-center gap-4">
              {computedPdfPages.map(({ meta, dims }) => (
                <PdfPageCanvas
                  key={`${activeDoc?.id ?? 'doc'}-${retryNonce}-${meta.pageNumber}`}
                  pdfDoc={pdfDoc!}
                  pageMeta={meta}
                  drawWidth={dims.drawWidth}
                  drawHeight={dims.drawHeight}
                  effectiveScale={dims.effectiveScale}
                  viewportEl={viewportRef.current}
                  onRenderError={setErrorMessage}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer Integrity Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-surface-border bg-surface px-3 py-2 font-mono text-[10px] text-text-muted sm:px-6">
          <span className="truncate">{documentGroup.subtitle ?? 'Verified Portfolio Record'}</span>
          <span>
            {activeDoc?.allowDownload
              ? 'Controlled Canvas Preview'
              : 'Controlled View-Only Canvas • Download & Print Disabled'}
          </span>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
