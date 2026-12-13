"use client";

import { useEffect, useRef } from "react";
import maplibregl, { type StyleSpecification } from "maplibre-gl";
import type { CampusSummary } from "@/lib/types";

interface GlobeExplorerProps {
  campuses: CampusSummary[];
  selectedCampusId: string | null;
  originCampusId: string | null;
  drawerOpen: boolean;
  leftSidebarOpen: boolean;
  resetSignal: number;
  uiTheme: "dark" | "light";
  introMode: boolean;
  onSelectCampus: (campus: CampusSummary) => void;
}

const SATELLITE_STYLE: StyleSpecification = {
  version: 8,
  projection: { type: "globe" },
  sources: {
    "esri-satellite": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 18,
      attribution: "Esri World Imagery",
    },
  },
  layers: [
    {
      id: "satellite-layer",
      type: "raster",
      source: "esri-satellite",
      paint: {
        "raster-brightness-max": 0.94,
        "raster-contrast": 0.08,
      },
    },
  ],
  sky: {
    "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 5, 1, 8, 0],
  },
};

function buildGreatCircleArc(
  from: [number, number],
  to: [number, number],
  steps = 44
): Array<[number, number]> {
  const [lng1, lat1] = from;
  const [lng2, lat2] = to;
  const coords: Array<[number, number]> = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lng = lng1 + (lng2 - lng1) * t;
    const lat = lat1 + (lat2 - lat1) * t;
    const arcLift = Math.sin(t * Math.PI) * Math.min(8, Math.abs(lng2 - lng1) * 0.06);
    coords.push([lng, Math.max(-85, Math.min(85, lat + arcLift))]);
  }
  return coords;
}

function buildCampusArcsGeoJson(
  campuses: CampusSummary[],
  originCampusId?: string | null
) {
  const origin =
    (originCampusId && campuses.find((c) => c.id === originCampusId)) ||
    campuses.find((c) => c.isHost) ||
    campuses[0];
  if (!origin) {
    return { type: "FeatureCollection" as const, features: [] };
  }

  const features = campuses
    .filter((c) => c.id !== origin.id)
    .map((target) => ({
      type: "Feature" as const,
      properties: { name: `${origin.shortName}-${target.shortName}` },
      geometry: {
        type: "LineString" as const,
        coordinates: buildGreatCircleArc(
          [origin.lng, origin.lat],
          [target.lng, target.lat]
        ),
      },
    }));

  return {
    type: "FeatureCollection" as const,
    features,
  };
}

function getSafeIntroPadding() {
  const isMobile = window.innerWidth < 640;
  return {
    top: Math.round(Math.min(window.innerHeight * (isMobile ? 0.42 : 0.56), 520)),
    bottom: 0,
    left: 0,
    right: 0,
  };
}

function getIntroZoom() {
  return window.innerWidth < 640 ? 2.42 : 2.15;
}

function getActivePadding(leftOpen: boolean, rightOpen: boolean) {
  const isWide = window.innerWidth >= 1024;
  const isSm = window.innerWidth >= 640;
  if (!isSm && rightOpen) {
    return {
      top: 108,
      bottom: Math.round(window.innerHeight * 0.62),
      left: 0,
      right: 0,
    };
  }
  return {
    top: isSm ? 64 : 108,
    bottom: 16,
    left: leftOpen && isWide ? 332 : 0,
    right: rightOpen && isSm ? 432 : 0,
  };
}

function getWideZoom(leftOpen: boolean, rightOpen: boolean) {
  if (window.innerWidth < 640) {
    return 1.32;
  }
  const isWide = window.innerWidth >= 1024;
  if (isWide && leftOpen && rightOpen) {
    return window.innerWidth >= 1440 ? 1.68 : 1.52;
  }
  return 1.95;
}

export default function GlobeExplorer({
  campuses,
  selectedCampusId,
  originCampusId,
  drawerOpen,
  leftSidebarOpen,
  resetSignal,
  uiTheme,
  introMode,
  onSelectCampus,
}: GlobeExplorerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const campusesRef = useRef(campuses);
  const originIdRef = useRef(originCampusId);
  const introModeRef = useRef(introMode);
  const selectedIdRef = useRef(selectedCampusId);
  const onSelectRef = useRef(onSelectCampus);
  const userInteractingRef = useRef(false);
  const animatingUntilRef = useRef(0);

  useEffect(() => {
    campusesRef.current = campuses;
    originIdRef.current = originCampusId;
    introModeRef.current = introMode;
    selectedIdRef.current = selectedCampusId;
    onSelectRef.current = onSelectCampus;
  }, [campuses, originCampusId, introMode, selectedCampusId, onSelectCampus]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: SATELLITE_STYLE,
      center: [106.8726, 8],
      zoom: introMode ? getIntroZoom() : getWideZoom(leftSidebarOpen, drawerOpen),
      pitch: introMode ? 12 : 14,
      maxZoom: 18,
      minZoom: 0.9,
      attributionControl: false,
    });

    map.setPadding(
      introMode
        ? getSafeIntroPadding()
        : getActivePadding(leftSidebarOpen, drawerOpen)
    );
    mapRef.current = map;

    const applyGlobeAndArcs = () => {
      try {
        map.setProjection({ type: "globe" });
        map.setSky({
          "atmosphere-blend": [
            "interpolate",
            ["linear"],
            ["zoom"],
            0,
            1,
            5,
            1,
            8,
            0,
          ],
        });
      } catch {
        // Ignore if style sky is not ready
      }

      const geojson = buildCampusArcsGeoJson(
        campusesRef.current,
        originIdRef.current
      );
      if (!map.getSource("nusa-arcs")) {
        map.addSource("nusa-arcs", {
          type: "geojson",
          data: geojson,
        });
      } else {
        const src = map.getSource("nusa-arcs") as maplibregl.GeoJSONSource;
        src.setData(geojson);
      }

      if (!map.getLayer("nusa-arcs-glow")) {
        map.addLayer({
          id: "nusa-arcs-glow",
          type: "line",
          source: "nusa-arcs",
          paint: {
            "line-color": "#c9186e",
            "line-width": 4,
            "line-opacity": 0.28,
            "line-blur": 3,
          },
        });
      }

      if (!map.getLayer("nusa-arcs-core")) {
        map.addLayer({
          id: "nusa-arcs-core",
          type: "line",
          source: "nusa-arcs",
          paint: {
            "line-color": "#7dd3fc",
            "line-width": 1.4,
            "line-opacity": 0.78,
            "line-dasharray": [2, 2],
          },
        });
      }
    };

    map.on("style.load", applyGlobeAndArcs);

    const stopSpin = () => {
      userInteractingRef.current = true;
    };
    const resumeSpin = () => {
      userInteractingRef.current = false;
    };

    map.on("mousedown", stopSpin);
    map.on("touchstart", stopSpin);
    map.on("mouseup", resumeSpin);
    map.on("touchend", resumeSpin);
    map.on("dragstart", stopSpin);
    map.on("dragend", resumeSpin);

    let spinRaf = 0;
    let lastTime = performance.now();
    const spinGlobe = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.1);
      lastTime = now;

      // IMPORTANT: pause spin during easeTo/flyTo animations so setCenter never aborts camera flights!
      if (
        now > animatingUntilRef.current &&
        !userInteractingRef.current &&
        !selectedIdRef.current &&
        map.getZoom() < 3.2
      ) {
        const center = map.getCenter();
        const speed = introModeRef.current ? 4.4 : 1.7;
        center.lng = ((center.lng + speed * dt + 180) % 360) - 180;
        map.setCenter(center);
      }
      spinRaf = requestAnimationFrame(spinGlobe);
    };
    spinRaf = requestAnimationFrame(spinGlobe);

    return () => {
      cancelAnimationFrame(spinRaf);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gentle planetary lighting nuance synced with Day / Night toggle
  const prevThemeRef = useRef<"dark" | "light">(uiTheme);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || prevThemeRef.current === uiTheme) return;
    prevThemeRef.current = uiTheme;

    if (map.isStyleLoaded() && map.getLayer("satellite-layer")) {
      map.setPaintProperty(
        "satellite-layer",
        "raster-brightness-max",
        uiTheme === "light" ? 1 : 0.9
      );
      map.setPaintProperty(
        "satellite-layer",
        "raster-saturation",
        uiTheme === "light" ? 0.14 : -0.05
      );
    }

    if (!selectedIdRef.current && map.getZoom() < 4) {
      const cur = map.getCenter();
      animatingUntilRef.current = performance.now() + 1150;
      map.easeTo({
        center: [((cur.lng + 28 + 180) % 360) - 180, cur.lat],
        duration: 1100,
      });
    }
  }, [uiTheme]);

  // Unified camera controller for Intro <-> Center Explorer <-> Campus Fly-To <-> Reset Wide View
  const prevStateRef = useRef({
    introMode,
    selectedCampusId,
    drawerOpen,
    leftSidebarOpen,
    resetSignal,
  });

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const prev = prevStateRef.current;
    const introChanged = prev.introMode !== introMode;
    const campusChanged = prev.selectedCampusId !== selectedCampusId;
    const resetTriggered = prev.resetSignal !== resetSignal;
    const layoutChanged =
      prev.drawerOpen !== drawerOpen || prev.leftSidebarOpen !== leftSidebarOpen;

    prevStateRef.current = {
      introMode,
      selectedCampusId,
      drawerOpen,
      leftSidebarOpen,
      resetSignal,
    };

    if (introMode) {
      if (introChanged) {
        animatingUntilRef.current = performance.now() + 1350;
        map.easeTo({
          center: [106.8726, 8],
          zoom: getIntroZoom(),
          pitch: 12,
          bearing: 0,
          padding: getSafeIntroPadding(),
          duration: 1300,
          essential: true,
        });
      }
      return;
    }

    // Active Explorer Mode
    const targetPadding = getActivePadding(leftSidebarOpen, drawerOpen);

    if (selectedCampusId && !resetTriggered) {
      if (campusChanged || introChanged || layoutChanged) {
        const campus = campuses.find((c) => c.id === selectedCampusId);
        if (!campus) return;
        animatingUntilRef.current = performance.now() + 1850;
        map.flyTo({
          center: [campus.lng, campus.lat],
          zoom: 11.8,
          pitch: 44,
          bearing: 10,
          padding: targetPadding,
          duration: 1750,
          essential: true,
        });
      }
      return;
    }

    if (introChanged || resetTriggered || (campusChanged && !selectedCampusId)) {
      animatingUntilRef.current = performance.now() + 1300;
      map.easeTo({
        center: [106.8726, 12],
        zoom: getWideZoom(leftSidebarOpen, drawerOpen),
        pitch: 14,
        bearing: 0,
        padding: targetPadding,
        duration: 1250,
        essential: true,
      });
    } else if (layoutChanged) {
      animatingUntilRef.current = performance.now() + 650;
      map.easeTo({
        zoom: getWideZoom(leftSidebarOpen, drawerOpen),
        padding: targetPadding,
        duration: 600,
        essential: true,
      });
    }
  }, [introMode, selectedCampusId, drawerOpen, leftSidebarOpen, resetSignal, campuses]);

  // Render campus markers & update arcs from dynamic origin campus
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (map.isStyleLoaded() && map.getSource("nusa-arcs")) {
      const src = map.getSource("nusa-arcs") as maplibregl.GeoJSONSource;
      src.setData(buildCampusArcsGeoJson(campuses, originCampusId));
    }

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (introMode) return;

    campuses.forEach((campus) => {
      const isSelected = campus.id === selectedCampusId;
      const isOrigin = campus.id === originCampusId;
      const el = document.createElement("button");
      el.type = "button";
      el.className =
        "group relative flex items-center justify-center p-2 -m-2 focus:outline-none cursor-pointer";
      el.setAttribute("aria-label", `Open ${campus.name}`);

      const ringColor = isOrigin
        ? "bg-[#c9186e]/55"
        : isSelected
          ? "bg-cyan-400/55"
          : "bg-sky-400/45";
      const coreColor = isOrigin
        ? "bg-[#c9186e] shadow-[0_0_16px_rgba(201,24,110,0.95)]"
        : isSelected
          ? "bg-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.9)]"
          : "bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]";

      el.innerHTML = `
        <span class="absolute w-7 h-7 rounded-full ${ringColor} campus-beacon-ring"></span>
        <span class="relative w-3.5 h-3.5 rounded-full border border-white/85 ${coreColor} transition-transform duration-200 group-hover:scale-125"></span>
        <span class="pointer-events-none absolute bottom-7 sm:bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-lg ios-glass text-[10px] sm:text-[11px] font-medium text-zinc-900 dark:text-zinc-100 opacity-95 group-hover:opacity-100 group-hover:-translate-y-0.5 transition-all flex items-center gap-1 sm:gap-1.5">
          <span class="font-mono text-[8px] sm:text-[9px] px-1 py-0.5 rounded bg-zinc-900/10 dark:bg-white/10 text-zinc-700 dark:text-zinc-300">${campus.countryCode}</span>
          <span>${campus.shortName}</span>
          <span class="text-zinc-500 dark:text-zinc-400 font-mono text-[9px] sm:text-[10px]">${campus.postCount}</span>
        </span>
      `;

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        onSelectRef.current(campus);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: "center" })
        .setLngLat([campus.lng, campus.lat])
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [campuses, selectedCampusId, originCampusId, introMode]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[2] w-full h-full"
      aria-label="Interactive 3D Earth Campus Map"
    />
  );
}
