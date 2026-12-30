'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { StoreImage } from '@/components/ui/StoreImage';

export function ProductGallery({ images, name }) {
  const [index, setIndex] = useState(0);
  const [origin, setOrigin] = useState(null); // hover zoom position, mouse only
  const dialogRef = useRef(null);
  const many = images.length > 1;
  const step = (by) => setIndex((i) => (i + by + images.length) % images.length);

  useEffect(() => {
    const dialog = dialogRef.current;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + images.length) % images.length);
    };
    dialog?.addEventListener('keydown', onKey);
    return () => dialog?.removeEventListener('keydown', onKey);
  }, [images.length]);

  const arrows = many && (
    <>
      <button type="button" onClick={() => step(-1)} aria-label="Previous image" className="absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-ivory/90 flex items-center justify-center cursor-pointer">
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button type="button" onClick={() => step(1)} aria-label="Next image" className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-ivory/90 flex items-center justify-center cursor-pointer">
        <ChevronRight className="w-5 h-5" />
      </button>
    </>
  );

  return (
    <div className="flex flex-col sm:flex-row-reverse gap-3">
      <div className="relative flex-1 aspect-3/4 bg-sand overflow-hidden">
        <button
          type="button"
          aria-label="Open full-size image"
          onClick={() => dialogRef.current?.showModal()}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return;
            const box = e.currentTarget.getBoundingClientRect();
            setOrigin(
              `${((e.clientX - box.left) / box.width) * 100}% ${((e.clientY - box.top) / box.height) * 100}%`
            );
          }}
          onPointerLeave={() => setOrigin(null)}
          className="absolute inset-0 cursor-zoom-in"
        >
          <span
            className="absolute inset-0 transition-transform duration-200 ease-out"
            style={origin ? { transform: 'scale(1.8)', transformOrigin: origin } : undefined}
          >
            <StoreImage
              src={images[index]}
              alt={many ? `${name}, view ${index + 1} of ${images.length}` : name}
              priority
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover object-top"
            />
          </span>
          <ZoomIn className="absolute right-4 bottom-4 w-5 h-5" aria-hidden="true" />
        </button>
        {arrows}
      </div>

      {many && (
        <div className="flex sm:flex-col gap-2 overflow-x-auto no-scrollbar">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === index}
              className={`relative w-16 sm:w-20 aspect-3/4 shrink-0 bg-sand cursor-pointer border-b-2 ${
                i === index ? 'border-charcoal' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <StoreImage src={src} alt="" sizes="80px" className="object-cover object-top" />
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-label={`${name}, full-size image`}
        className="m-0 w-screen h-dvh max-w-none max-h-none bg-ivory backdrop:bg-ivory"
      >
        <div className="relative w-full h-full">
          <StoreImage src={images[index]} alt={name} sizes="100vw" className="object-contain" />
          {arrows}
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close full-size image"
            className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </dialog>
    </div>
  );
}
