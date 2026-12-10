import type { BlockParams } from "@platforma-open/milaboratories.3d-structure-based-liabilities.kind";
import type { DatasetSelection, PlDataTableStateV2 } from "@platforma-sdk/model";
import { createPlDataTableStateV2, createPlRef } from "@platforma-sdk/model";
import { describe, expect, test } from "vitest";
import { dataModel } from "./index";
import { applyParams, deriveTemplateParams } from "./params";
import type { BlockData } from "./types";

const defaults = (): BlockData => dataModel.getDefaultData().data;

/** Params and data as the block receives them: they cross a JSON boundary, which drops undefined keys. */
const viaJson = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

function structures(blockId: string): DatasetSelection {
  return {
    __isDatasetSelection: "v1",
    primary: {
      __isPrimaryRef: "v1",
      column: createPlRef(blockId, "pdbsMap", true),
    },
  };
}

/** A results table the user has sorted and searched. */
function sortedTable(): PlDataTableStateV2 {
  return {
    ...createPlDataTableStateV2(),
    stateCache: [
      {
        sourceId: "scores",
        gridState: {},
        sorting: [],
        hiddenColIds: null,
        sheetsState: [],
        filtersState: null,
        defaultFiltersState: null,
        searchString: "VH3",
      },
    ],
  };
}

function filled(): BlockData {
  return {
    dataset: structures("structurePrediction1"),
    frConfThresh: 3.5,
    cdrConfThresh: 7.0,
    customBlockLabel: "",
    tableState: createPlDataTableStateV2(),
  };
}

/** Data carrying what the params do not describe: a label the user typed and the table view. */
function edited(): BlockData {
  return {
    ...filled(),
    dataset: structures("structurePrediction2"),
    frConfThresh: 5.0,
    customBlockLabel: "Lead candidates",
    tableState: sortedTable(),
  };
}

const datas: Record<string, () => BlockData> = { defaults, filled, edited };

const paramsCases: Record<string, BlockParams> = {
  empty: {},
  gates: { frConfThresh: 2.5, cdrConfThresh: 8.0 },
  full: { dataset: structures("structurePrediction3"), frConfThresh: 4.5, cdrConfThresh: 5.5 },
};

describe("applyParams(d, templateParams(d)) is d", () => {
  for (const [name, make] of Object.entries(datas)) {
    test(name, () => {
      const d = viaJson(make());
      expect(viaJson(applyParams(d, viaJson(deriveTemplateParams(d))))).toStrictEqual(d);
    });
  }
});

describe("templateParams(applyParams(d, p)) does not depend on d", () => {
  for (const [paramsName, params] of Object.entries(paramsCases)) {
    for (const [dataName, make] of Object.entries(datas)) {
      test(`${paramsName} onto ${dataName}`, () => {
        const p = viaJson(params);
        expect(viaJson(deriveTemplateParams(applyParams(viaJson(make()), p)))).toStrictEqual(
          viaJson(deriveTemplateParams(applyParams(defaults(), p))),
        );
      });
    }
  }
});

describe("applyParams", () => {
  test("onto the defaults, gives what init gave for the same params", () => {
    const p = viaJson(paramsCases.full);
    // What `init` built from params before `applyParams` took that over.
    expect(viaJson(applyParams(defaults(), p))).toStrictEqual(
      viaJson({
        dataset: p.dataset,
        frConfThresh: 4.5,
        cdrConfThresh: 5.5,
        customBlockLabel: "",
        tableState: createPlDataTableStateV2(),
      }),
    );
  });

  test("onto the defaults with no params, gives the defaults", () => {
    expect(viaJson(applyParams(defaults(), {}))).toStrictEqual(viaJson(defaults()));
  });

  test("unsets the dataset and resets the gates the params leave out", () => {
    const result = applyParams(viaJson(edited()), {});
    expect(result.dataset).toBeUndefined();
    expect(result.frConfThresh).toBe(4.0);
    expect(result.cdrConfThresh).toBe(6.0);
  });

  test("keeps the label and the table state", () => {
    const d = viaJson(edited());
    const result = applyParams(d, viaJson(paramsCases.full));
    expect(result.customBlockLabel).toBe("Lead candidates");
    expect(result.tableState).toStrictEqual(d.tableState);
    expect(result.dataset).toStrictEqual(viaJson(paramsCases.full.dataset));
  });
});
