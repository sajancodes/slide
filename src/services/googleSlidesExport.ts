import { PRESENTER_NAME } from '../content/facts';
import type { SlideDefinition } from '../slides/types';

interface SlidesApiError {
  readonly error?: { readonly message?: string };
}

interface CreatedPresentation {
  readonly presentationId: string;
  readonly slides?: readonly { readonly objectId: string }[];
}

export interface ExportResult {
  readonly presentationId: string;
  readonly url: string;
}

const SLIDES_ENDPOINT = 'https://slides.googleapis.com/v1/presentations';

function buildBatchRequests(
  slides: readonly SlideDefinition[],
  initialSlideId: string | undefined,
): readonly Record<string, unknown>[] {
  const requests: Record<string, unknown>[] = [];

  slides.forEach((slide, idx) => {
    const pageId = `ozone_slide_${idx + 1}`;
    const titleId = `${pageId}_title`;
    const bodyId = `${pageId}_body`;

    requests.push({
      createSlide: {
        objectId: pageId,
        insertionIndex: idx,
        slideLayoutReference: { predefinedLayout: 'TITLE_AND_BODY' },
        placeholderIdMappings: [
          { layoutPlaceholder: { type: 'TITLE', index: 0 }, objectId: titleId },
          { layoutPlaceholder: { type: 'BODY', index: 0 }, objectId: bodyId },
        ],
      },
    });

    const titleText = `${slide.meta.number}. ${slide.meta.title}`;
    const bodyLines = [
      ...slide.meta.exportBullets,
      ...(slide.meta.exportEquation ? [`\n${slide.meta.exportEquation}`] : []),
    ];

    requests.push({
      insertText: {
        objectId: titleId,
        insertionIndex: 0,
        text: titleText,
      },
    });

    requests.push({
      insertText: {
        objectId: bodyId,
        insertionIndex: 0,
        text: bodyLines.join('\n'),
      },
    });
  });

  if (initialSlideId) {
    requests.push({
      deleteObject: { objectId: initialSlideId },
    });
  }

  return requests;
}

/**
 * Creates a real Google Slides presentation containing all 12 ozone chemistry
 * slides via the Google Slides v1 REST API using the caller's OAuth bearer token.
 */
export async function exportDeckToGoogleSlides(
  accessToken: string,
  slides: readonly SlideDefinition[],
): Promise<ExportResult> {
  const createRes = await fetch(SLIDES_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: `Ozone (O₃) — Unit 9.3 (${PRESENTER_NAME})`,
    }),
  });

  if (!createRes.ok) {
    const errBody = (await createRes.json().catch(() => ({}))) as SlidesApiError;
    if (createRes.status === 401) {
      throw new Error('AUTH_EXPIRED');
    }
    throw new Error(errBody.error?.message ?? `Slides API returned ${createRes.status}.`);
  }

  const created = (await createRes.json()) as CreatedPresentation;
  const initialSlideId = created.slides?.[0]?.objectId;

  const batchRes = await fetch(`${SLIDES_ENDPOINT}/${created.presentationId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: buildBatchRequests(slides, initialSlideId),
    }),
  });

  if (!batchRes.ok) {
    const errBody = (await batchRes.json().catch(() => ({}))) as SlidesApiError;
    if (batchRes.status === 401) {
      throw new Error('AUTH_EXPIRED');
    }
    throw new Error(errBody.error?.message ?? `Could not populate slides (${batchRes.status}).`);
  }

  return {
    presentationId: created.presentationId,
    url: `https://docs.google.com/presentation/d/${created.presentationId}/edit`,
  };
}
