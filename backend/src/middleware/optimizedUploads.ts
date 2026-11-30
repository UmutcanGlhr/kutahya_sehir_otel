import {
  existsSync,
} from "node:fs";

import {
  mkdir,
} from "node:fs/promises";

import path from "node:path";

import type {
  RequestHandler,
} from "express";

import sharp from "sharp";

const jobs =
  new Map<
    string,
    Promise<void>
  >();

const supported =
  new Set([
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".avif",
  ]);

function safeRelativePath(
  value: string
) {
  const decoded =
    decodeURIComponent(
      value
    );

  const normalized =
    path
      .normalize(decoded)
      .replace(
        /^(\.\.(\/|\\|$))+/,
        ""
      )
      .replace(
        /^[/\\]+/,
        ""
      );

  return normalized;
}

function clampWidth(
  value: unknown
) {
  const width =
    Number(value);

  if (
    !Number.isFinite(
      width
    )
  ) {
    return 1920;
  }

  return Math.min(
    1920,
    Math.max(
      320,
      Math.round(width)
    )
  );
}

function chooseFormat(
  accept: string
) {
  if (
    accept.includes(
      "image/avif"
    )
  ) {
    return "avif";
  }

  if (
    accept.includes(
      "image/webp"
    )
  ) {
    return "webp";
  }

  return "original";
}

async function makeVariant(
  sourcePath: string,
  targetPath: string,
  width: number,
  format:
    | "avif"
    | "webp"
) {
  const existing =
    jobs.get(
      targetPath
    );

  if (existing) {
    return existing;
  }

  const job =
    (async () => {
      await mkdir(
        path.dirname(
          targetPath
        ),
        {
          recursive: true,
        }
      );

      const image =
        sharp(
          sourcePath,
          {
            failOn:
              "none",
          }
        ).rotate();

      image.resize({
        width,
        withoutEnlargement:
          true,
        fit: "inside",
      });

      if (
        format ===
        "avif"
      ) {
        image.avif({
          quality: 58,
          effort: 4,
        });
      } else {
        image.webp({
          quality: 76,
          effort: 4,
        });
      }

      await image.toFile(
        targetPath
      );
    })();

  jobs.set(
    targetPath,
    job
  );

  try {
    await job;
  } finally {
    jobs.delete(
      targetPath
    );
  }
}

export function optimizedUploads(
  uploadsRoot: string
): RequestHandler {
  const root =
    path.resolve(
      uploadsRoot
    );

  return async (
    req,
    res,
    next
  ) => {
    try {
      const relative =
        safeRelativePath(
          req.path
        );

      const original =
        path.resolve(
          root,
          relative
        );

      if (
        !original.startsWith(
          root
        )
      ) {
        return res
          .status(403)
          .end();
      }

      if (
        !existsSync(
          original
        )
      ) {
        return next();
      }

      const extension =
        path
          .extname(
            original
          )
          .toLowerCase();

      if (
        !supported.has(
          extension
        )
      ) {
        res.setHeader(
          "Cache-Control",
          "public, max-age=86400"
        );

        return res.sendFile(
          original
        );
      }

      const width =
        clampWidth(
          req.query.w
        );

      const format =
        chooseFormat(
          req.get(
            "accept"
          ) || ""
        );

      res.setHeader(
        "Vary",
        "Accept"
      );

      res.setHeader(
        "Cache-Control",
        process.env
            .NODE_ENV ===
          "production"
          ? "public, max-age=31536000, immutable"
          : "public, max-age=3600"
      );

      if (
        format ===
        "original"
      ) {
        return res.sendFile(
          original
        );
      }

      const relativeWithoutExt =
        relative.slice(
          0,
          -extension.length
        );

      const target =
        path.join(
          root,
          ".optimized",
          String(width),
          `${relativeWithoutExt}.${format}`
        );

      if (
        !existsSync(
          target
        )
      ) {
        await makeVariant(
          original,
          target,
          width,
          format
        );
      }

      res.type(
        format ===
          "avif"
          ? "image/avif"
          : "image/webp"
      );

      return res.sendFile(
        target
      );
    } catch (error) {
      console.error(
        "Image optimization error:",
        error
      );

      return next();
    }
  };
}
