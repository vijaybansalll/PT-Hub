import { Product } from "@/app/data";

export const CSV_HEADERS = [
  "id",
  "name",
  "category",
  "price",
  "rating",
  "reviewsCount",
  "video",
  "description",
  "isNew",
  "isPopular",
] as const;

export interface CsvImportRow {
  id?: string;
  name: string;
  category: Product["category"];
  price: number;
  rating: number;
  reviewsCount: number;
  video: string;
  description: string;
  isNew: boolean;
  isPopular: boolean;
}

export interface CsvParseResult {
  rows: CsvImportRow[];
  errors: string[];
}

const VALID_CATEGORIES = new Set<string>(["Utilities", "Jewellery", "Dresses"]);

const REQUIRED_COLUMNS = [
  "name",
  "category",
  "price",
  "video",
  "description",
] as const;

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const str = value === undefined || value === null ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serializes products into an RFC-4180 compliant CSV string ready for download.
 */
export function productsToCsv(products: Product[]): string {
  const headerLine = CSV_HEADERS.join(",");
  const dataLines = products.map((product) =>
    [
      escapeCsvCell(product.id),
      escapeCsvCell(product.name),
      escapeCsvCell(product.category),
      escapeCsvCell(product.price),
      escapeCsvCell(product.rating),
      escapeCsvCell(product.reviewsCount),
      escapeCsvCell(product.video),
      escapeCsvCell(product.description),
      escapeCsvCell(Boolean(product.isNew)),
      escapeCsvCell(Boolean(product.isPopular)),
    ].join(","),
  );

  return [headerLine, ...dataLines].join("\r\n");
}

/**
 * Triggers a browser download of the current product catalog as a CSV file.
 */
export function downloadProductsCsv(products: Product[]): void {
  const csvContent = productsToCsv(products);
  const blob = new Blob([`\uFEFF${csvContent}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStamp = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `pt-hub-products-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * RFC-4180 compliant CSV parser supporting quoted fields, escaped quotes,
 * embedded commas, and multi-line cell values.
 */
function parseCsvMatrix(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentCell);
      currentCell = "";
    } else if (ch === "\r" && next === "\n") {
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
    } else {
      currentCell += ch;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.trim() !== ""));
}

function parseBooleanCell(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return normalized === "true" || normalized === "yes" || normalized === "1";
}

/**
 * Parses and validates an uploaded CSV string into structured product import rows.
 */
export function parseProductsCsv(rawText: string): CsvParseResult {
  const matrix = parseCsvMatrix(rawText);
  if (matrix.length === 0) {
    return { rows: [], errors: ["The CSV file is empty."] };
  }

  const headerIndex = new Map<string, number>();
  matrix[0].forEach((header, idx) => {
    headerIndex.set(header.trim().toLowerCase(), idx);
  });

  const missingColumns = REQUIRED_COLUMNS.filter(
    (col) => !headerIndex.has(col.toLowerCase()),
  );
  if (missingColumns.length > 0) {
    return {
      rows: [],
      errors: [`Missing required columns: ${missingColumns.join(", ")}`],
    };
  }

  const getCell = (row: string[], col: string): string => {
    const idx = headerIndex.get(col.toLowerCase());
    if (idx === undefined) return "";
    return (row[idx] ?? "").trim();
  };

  const rows: CsvImportRow[] = [];
  const errors: string[] = [];

  for (let i = 1; i < matrix.length; i++) {
    const row = matrix[i];
    const rowNum = i + 1;

    const id = getCell(row, "id");
    const name = getCell(row, "name");
    const rawCategory = getCell(row, "category");
    const rawPrice = getCell(row, "price");
    const rawRating = getCell(row, "rating");
    const rawReviewsCount = getCell(row, "reviewsCount");
    const video = getCell(row, "video");
    const description = getCell(row, "description");
    const isNew = parseBooleanCell(getCell(row, "isNew"));
    const isPopular = parseBooleanCell(getCell(row, "isPopular"));

    const rowErrors: string[] = [];

    if (!name) {
      rowErrors.push(`Row ${rowNum}: name is required.`);
    }

    const matchedCategory = Array.from(VALID_CATEGORIES).find(
      (cat) => cat.toLowerCase() === rawCategory.toLowerCase(),
    ) as Product["category"] | undefined;
    if (!matchedCategory) {
      rowErrors.push(
        `Row ${rowNum}: category must be Utilities, Jewellery, or Dresses.`,
      );
    }

    const price = Number(rawPrice);
    if (!rawPrice || !Number.isFinite(price) || price <= 0) {
      rowErrors.push(`Row ${rowNum}: price must be a positive number.`);
    }

    const rating = rawRating === "" ? 0 : Number(rawRating);
    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      rowErrors.push(`Row ${rowNum}: rating must be between 0 and 5.`);
    }

    const reviewsCount =
      rawReviewsCount === "" ? 0 : Number.parseInt(rawReviewsCount, 10);
    if (!Number.isFinite(reviewsCount) || reviewsCount < 0) {
      rowErrors.push(
        `Row ${rowNum}: reviewsCount must be a non-negative integer.`,
      );
    }

    if (!video) {
      rowErrors.push(`Row ${rowNum}: video URL is required.`);
    }

    if (!description) {
      rowErrors.push(`Row ${rowNum}: description is required.`);
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
      continue;
    }

    rows.push({
      ...(id ? { id } : {}),
      name,
      category: matchedCategory!,
      price,
      rating,
      reviewsCount,
      video,
      description,
      isNew,
      isPopular,
    });
  }

  return { rows, errors };
}
