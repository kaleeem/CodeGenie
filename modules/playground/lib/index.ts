import { TemplateFile, TemplateFolder } from "./path-to-json";

export function getFileNameWithExtension(file: TemplateFile): string {
  return file.fileExtension
    ? `${file.filename}.${file.fileExtension}`
    : file.filename;
}

export function buildFilePath(file: TemplateFile, parentPath = ""): string {
  const fileName = getFileNameWithExtension(file);
  const cleanParent = parentPath.replace(/^\/+|\/+$/g, "");
  return cleanParent ? `${cleanParent}/${fileName}` : fileName;
}

function findFilePathByPredicate(
  folder: TemplateFolder,
  predicate: (item: TemplateFile) => boolean,
  pathSoFar: string[] = []
): string | null {
  for (const item of folder.items) {
    if ("folderName" in item) {
      const res = findFilePathByPredicate(item, predicate, [
        ...pathSoFar,
        item.folderName,
      ]);
      if (res) return res;
    } else if (predicate(item)) {
      return [...pathSoFar, getFileNameWithExtension(item)].join("/");
    }
  }
  return null;
}

export function findFilePath(
  file: TemplateFile,
  folder: TemplateFolder,
  pathSoFar: string[] = []
): string | null {
  // Prefer exact object identity first so same-named files in different folders resolve accurately
  const byReference = findFilePathByPredicate(
    folder,
    (item) => item === file,
    pathSoFar
  );
  if (byReference) return byReference;

  return findFilePathByPredicate(
    folder,
    (item) =>
      item.filename === file.filename &&
      item.fileExtension === file.fileExtension,
    pathSoFar
  );
}

export function updateFileContentByPath(
  folder: TemplateFolder,
  filePath: string,
  content: string
): { updated: TemplateFolder; found: boolean } {
  const segments = filePath.split("/").filter(Boolean);
  if (segments.length === 0) {
    return { updated: folder, found: false };
  }

  let found = false;

  const updateFolder = (
    current: TemplateFolder,
    depth: number
  ): TemplateFolder => {
    const targetSegment = segments[depth];
    const isLeaf = depth === segments.length - 1;

    return {
      ...current,
      items: current.items.map((item) => {
        if ("folderName" in item) {
          if (!isLeaf && item.folderName === targetSegment) {
            return updateFolder(item, depth + 1);
          }
          return item;
        }

        if (isLeaf && getFileNameWithExtension(item) === targetSegment) {
          found = true;
          return { ...item, content };
        }

        return item;
      }),
    };
  };

  const updated = updateFolder(folder, 0);
  return { updated, found };
}

/**
 * Generates a unique file ID based on file location in folder structure
 * @param file The template file
 * @param rootFolder The root template folder containing all files
 * @param parentPath Optional known parent folder path
 * @returns A unique file identifier matching the relative file path
 */
export const generateFileId = (
  file: TemplateFile,
  rootFolder: TemplateFolder,
  parentPath?: string
): string => {
  if (parentPath !== undefined) {
    return buildFilePath(file, parentPath);
  }

  return findFilePath(file, rootFolder)?.replace(/^\/+/, "") || buildFilePath(file);
};