import type { BlockParams } from "@platforma-open/milaboratories.3d-structure-based-liabilities.kind";
import type { BlockData } from "./types";

/** Framework-region confidence gate (Å) until the user or the params set one. */
export const DEFAULT_FR_CONF_THRESH = 4.0;

/** CDR confidence gate (Å) until the user or the params set one. */
export const DEFAULT_CDR_CONF_THRESH = 6.0;

/**
 * Projects back exactly the fields the kind's `BlockParams` declares — the inverse of
 * {@link applyParams}. `dataset` goes with the gates, so a project made from the template
 * scores the structures of the block the original one read. `tableState` and
 * `customBlockLabel` are not configuration, so they do not travel.
 */
export function deriveTemplateParams(data: BlockData): BlockParams {
  return {
    dataset: data.dataset,
    frConfThresh: data.frConfThresh,
    cdrConfThresh: data.cdrConfThresh,
  };
}

/**
 * Puts params onto block data — the inverse of {@link deriveTemplateParams}.
 *
 * The three fields the params describe are whole: one the params leave out is unset (`dataset`)
 * or back to its default (the gates), not kept from `data`. The table state and the custom
 * block label are not in the params and are kept.
 */
export function applyParams(data: BlockData, params: BlockParams): BlockData {
  return {
    ...data,
    dataset: params.dataset,
    frConfThresh: params.frConfThresh ?? DEFAULT_FR_CONF_THRESH,
    cdrConfThresh: params.cdrConfThresh ?? DEFAULT_CDR_CONF_THRESH,
  };
}
