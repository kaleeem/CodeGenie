import { create } from "zustand";
import { toast } from "sonner";

import { TemplateFile, TemplateFolder } from "../lib/path-to-json";

import { buildFilePath, generateFileId } from "../lib";

interface OpenFile extends TemplateFile {
  id: string;
  hasUnsavedChanges: boolean;
  content: string;
  originalContent: string;
}

interface FileExplorerState {
  playgroundId: string;
  templateData: TemplateFolder | null;
  openFiles: OpenFile[];
  activeFileId: string | null;
  editorContent: string;

  //   Setter Functions
  setPlaygroundId: (id: string) => void;
  setTemplateData: (data: TemplateFolder | null) => void;
  setEditorContent: (content: string) => void;
  setOpenFiles: (files: OpenFile[]) => void;
  setActiveFileId: (fileId: string | null) => void;

  //   Functions
  openFile: (file: TemplateFile, parentPath?: string) => void;
  closeFile: (fileId: string) => void;
  closeAllFiles: () => void;
  resetExplorer: () => void;

  // File explorer methods
   handleAddFile: (
    newFile: TemplateFile,
    parentPath: string,
    writeFileSync: (filePath: string, content: string) => Promise<void>,
    instance: any,
    saveTemplateData: (data: TemplateFolder) => Promise<void>
  ) => Promise<void>;

  handleAddFolder: (
    newFolder: TemplateFolder, 
    parentPath: string, 
    instance: any, 
    saveTemplateData: (data: TemplateFolder) => Promise<void>
  ) => Promise<void>;

  handleDeleteFile: (
    file: TemplateFile, 
    parentPath: string, 
    saveTemplateData: (data: TemplateFolder) => Promise<void>,
    instance?: any
  ) => Promise<void>;
  handleDeleteFolder: (
    folder: TemplateFolder,
    parentPath: string,
    saveTemplateData: (data: TemplateFolder) => Promise<void>,
    instance?: any
  ) => Promise<void>;
  handleRenameFile: (
    file: TemplateFile,
    newFilename: string,
    newExtension: string,
    parentPath: string,
    saveTemplateData: (data: TemplateFolder) => Promise<void>,
    instance?: any
  ) => Promise<void>;
  handleRenameFolder: (
    folder: TemplateFolder,
    newFolderName: string,
    parentPath: string,
    saveTemplateData: (data: TemplateFolder) => Promise<void>,
    instance?: any
  ) => Promise<void>;
  
  updateFileContent: (fileId: string, content: string) => void;
}

// @ts-ignore
export const useFileExplorer = create<FileExplorerState>((set, get) => ({
  templateData: null,
  playgroundId: "",
  openFiles: [] satisfies OpenFile[],
  activeFileId: null,
  editorContent: "",

  setTemplateData: (data) => set({ templateData: data }),
  setPlaygroundId(id) {
    set({ playgroundId: id });
  },
  setEditorContent: (content) => set({ editorContent: content }),
  setOpenFiles: (files) => set({ openFiles: files }),
  setActiveFileId: (fileId) => set({ activeFileId: fileId }),

  openFile: (file, parentPath) => {
    const templateData = get().templateData;
    if (!templateData) return;
    const fileId = generateFileId(file, templateData, parentPath);
    const { openFiles } = get();
    const existingFile = openFiles.find((f) => f.id === fileId);

    if (existingFile) {
      set({ activeFileId: fileId, editorContent: existingFile.content });
      return;
    }

    const newOpenFile: OpenFile = {
      ...file,
      id: fileId,
      hasUnsavedChanges: false,
      content: file.content || "",
      originalContent: file.content || "",
    };

    set((state) => ({
      openFiles: [...state.openFiles, newOpenFile],
      activeFileId: fileId,
      editorContent: file.content || "",
    }));
  },

  closeFile:(fileId)=>{
    const {openFiles , activeFileId} = get();
     const newFiles = openFiles.filter((f) => f.id !== fileId);

      // If we're closing the active file, switch to another file or clear active
    let newActiveFileId = activeFileId;
    let newEditorContent = get().editorContent;

    if(activeFileId === fileId){
        if(newFiles.length > 0){
              const lastFile = newFiles[newFiles.length - 1];
        newActiveFileId = lastFile.id;
        newEditorContent = lastFile.content;
        }
        else{
            newActiveFileId = null;
            newEditorContent = "";
        }
    }

    set({
        openFiles:newFiles,
        activeFileId:newActiveFileId,
        editorContent:newEditorContent
    })
    
  },
    closeAllFiles: () => {
    set({
      openFiles: [],
      activeFileId: null,
      editorContent: "",
    });
  },

  resetExplorer: () => {
    set({
      playgroundId: "",
      templateData: null,
      openFiles: [],
      activeFileId: null,
      editorContent: "",
    });
  },

  handleAddFile:async(newFile , parentPath , writeFileSync , instance , saveTemplateData)=>{
        const { templateData, playgroundId: activePlaygroundId } = get();
    if (!templateData || !activePlaygroundId) return;

    try {
      const updatedTemplateData = JSON.parse(JSON.stringify(templateData)) as TemplateFolder;
      const pathParts = parentPath.split("/");
      let currentFolder = updatedTemplateData;

      for (const part of pathParts) {
        if (part) {
          const nextFolder = currentFolder.items.find(
            (item) => "folderName" in item && item.folderName === part
          ) as TemplateFolder;
          if (nextFolder) currentFolder = nextFolder;
        }
      }

      currentFolder.items.push(newFile);
      set({ templateData: updatedTemplateData });

      // Use the passed saveTemplateData function
      await saveTemplateData(updatedTemplateData);
      if (get().playgroundId !== activePlaygroundId) return;
      toast.success(`Created file: ${newFile.filename}.${newFile.fileExtension}`);

      // Sync with web container
      if (writeFileSync) {
        const filePath = parentPath
          ? `${parentPath}/${newFile.filename}.${newFile.fileExtension}`
          : `${newFile.filename}.${newFile.fileExtension}`;
        await writeFileSync(filePath, newFile.content || "");
      }

      if (get().playgroundId !== activePlaygroundId) return;
      get().openFile(newFile, parentPath);
    } catch (error) {
      if (get().playgroundId !== activePlaygroundId) return;
      console.error("Error adding file:", error);
      toast.error("Failed to create file");
    }
  },

    handleAddFolder: async (newFolder, parentPath, instance, saveTemplateData) => {
    const { templateData, playgroundId: activePlaygroundId } = get();
    if (!templateData || !activePlaygroundId) return;

    try {
      const updatedTemplateData = JSON.parse(JSON.stringify(templateData)) as TemplateFolder;
      const pathParts = parentPath.split("/");
      let currentFolder = updatedTemplateData;

      for (const part of pathParts) {
        if (part) {
          const nextFolder = currentFolder.items.find(
            (item) => "folderName" in item && item.folderName === part
          ) as TemplateFolder;
          if (nextFolder) currentFolder = nextFolder;
        }
      }

      currentFolder.items.push(newFolder);
      set({ templateData: updatedTemplateData });

      // Use the passed saveTemplateData function
      await saveTemplateData(updatedTemplateData);
      if (get().playgroundId !== activePlaygroundId) return;
      toast.success(`Created folder: ${newFolder.folderName}`);

      // Sync with web container
      if (instance && instance.fs) {
        const folderPath = parentPath
          ? `${parentPath}/${newFolder.folderName}`
          : newFolder.folderName;
        await instance.fs.mkdir(folderPath, { recursive: true });
      }
    } catch (error) {
      if (get().playgroundId !== activePlaygroundId) return;
      console.error("Error adding folder:", error);
      toast.error("Failed to create folder");
    }
  },

    handleDeleteFile: async (file, parentPath, saveTemplateData, instance) => {
    const { templateData, openFiles, playgroundId: activePlaygroundId } = get();
    if (!templateData || !activePlaygroundId) return;

    try {
      const updatedTemplateData = JSON.parse(
        JSON.stringify(templateData)
      ) as TemplateFolder;
      const pathParts = parentPath.split("/");
      let currentFolder = updatedTemplateData;

      for (const part of pathParts) {
        if (part) {
          const nextFolder = currentFolder.items.find(
            (item) => "folderName" in item && item.folderName === part
          ) as TemplateFolder;
          if (nextFolder) currentFolder = nextFolder;
        }
      }

      currentFolder.items = currentFolder.items.filter(
        (item) =>
          !("filename" in item) ||
          item.filename !== file.filename ||
          item.fileExtension !== file.fileExtension
      );

      // Find and close the file if it's open using its exact path ID
      const fileId = buildFilePath(file, parentPath);
      const openFile = openFiles.find((f) => f.id === fileId);
      
      if (openFile) {
        // Close the file using the closeFile method
        get().closeFile(fileId);
      }

      set({ templateData: updatedTemplateData });

      await saveTemplateData(updatedTemplateData);
      if (get().playgroundId !== activePlaygroundId) return;
      if (instance?.fs) {
        await instance.fs.rm(fileId, { force: true }).catch(() => undefined);
      }
      toast.success(`Deleted file: ${fileId}`);
    } catch (error) {
      if (get().playgroundId !== activePlaygroundId) return;
      console.error("Error deleting file:", error);
      toast.error("Failed to delete file");
    }
  },

    handleDeleteFolder: async (folder, parentPath, saveTemplateData, instance) => {
    const { templateData, playgroundId: activePlaygroundId } = get();
    if (!templateData || !activePlaygroundId) return;

    try {
      const updatedTemplateData = JSON.parse(
        JSON.stringify(templateData)
      ) as TemplateFolder;
      const pathParts = parentPath.split("/");
      let currentFolder = updatedTemplateData;

      for (const part of pathParts) {
        if (part) {
          const nextFolder = currentFolder.items.find(
            (item) => "folderName" in item && item.folderName === part
          ) as TemplateFolder;
          if (nextFolder) currentFolder = nextFolder;
        }
      }

      currentFolder.items = currentFolder.items.filter(
        (item) =>
          !("folderName" in item) || item.folderName !== folder.folderName
      );

      // Close all files in the deleted folder recursively
      const closeFilesInFolder = (folder: TemplateFolder, currentPath: string = "") => {
        folder.items.forEach((item) => {
          if ("filename" in item) {
            const fileId = buildFilePath(item, currentPath);
            get().closeFile(fileId);
          } else if ("folderName" in item) {
            const newPath = currentPath ? `${currentPath}/${item.folderName}` : item.folderName;
            closeFilesInFolder(item, newPath);
          }
        });
      };
      
      const folderPath = parentPath ? `${parentPath}/${folder.folderName}` : folder.folderName;
      closeFilesInFolder(folder, folderPath);

      set({ templateData: updatedTemplateData });

      await saveTemplateData(updatedTemplateData);
      if (get().playgroundId !== activePlaygroundId) return;
      if (instance?.fs) {
        await instance.fs
          .rm(folderPath, { recursive: true, force: true })
          .catch(() => undefined);
      }
      toast.success(`Deleted folder: ${folder.folderName}`);
    } catch (error) {
      if (get().playgroundId !== activePlaygroundId) return;
      console.error("Error deleting folder:", error);
      toast.error("Failed to delete folder");
    }
  },

   handleRenameFile: async (
    file,
    newFilename,
    newExtension,
    parentPath,
    saveTemplateData,
    instance
  ) => {
    const { templateData, openFiles, activeFileId, playgroundId: activePlaygroundId } = get();
    if (!templateData || !activePlaygroundId) return;

    // Generate old and new file IDs using the exact parent folder path
    const oldFileId = buildFilePath(file, parentPath);
    const newFile = { ...file, filename: newFilename, fileExtension: newExtension };
    const newFileId = buildFilePath(newFile, parentPath);

    try {
      const updatedTemplateData = JSON.parse(
        JSON.stringify(templateData)
      ) as TemplateFolder;
      const pathParts = parentPath.split("/");
      let currentFolder = updatedTemplateData;

      for (const part of pathParts) {
        if (part) {
          const nextFolder = currentFolder.items.find(
            (item) => "folderName" in item && item.folderName === part
          ) as TemplateFolder;
          if (nextFolder) currentFolder = nextFolder;
        }
      }

      const fileIndex = currentFolder.items.findIndex(
        (item) =>
          "filename" in item &&
          item.filename === file.filename &&
          item.fileExtension === file.fileExtension
      );

      if (fileIndex !== -1) {
        const updatedFile = {
          ...currentFolder.items[fileIndex],
          filename: newFilename,
          fileExtension: newExtension,
        } as TemplateFile;
        currentFolder.items[fileIndex] = updatedFile;

        // Update open files with new ID and names
        const updatedOpenFiles = openFiles.map((f) =>
          f.id === oldFileId
            ? {
                ...f,
                id: newFileId,
                filename: newFilename,
                fileExtension: newExtension,
              }
            : f
        );

        set({
          templateData: updatedTemplateData,
          openFiles: updatedOpenFiles,
          activeFileId: activeFileId === oldFileId ? newFileId : activeFileId,
        });

        await saveTemplateData(updatedTemplateData);
        if (get().playgroundId !== activePlaygroundId) return;
        if (instance?.fs && oldFileId !== newFileId) {
          await instance.fs.rename(oldFileId, newFileId).catch(() => undefined);
        }
        toast.success(`Renamed file to: ${newFileId}`);
      }
    } catch (error) {
      if (get().playgroundId !== activePlaygroundId) return;
      console.error("Error renaming file:", error);
      toast.error("Failed to rename file");
    }
  },

  
  handleRenameFolder: async (folder, newFolderName, parentPath, saveTemplateData, instance) => {
    const { templateData, playgroundId: activePlaygroundId } = get();
    if (!templateData || !activePlaygroundId) return;

    try {
      const updatedTemplateData = JSON.parse(
        JSON.stringify(templateData)
      ) as TemplateFolder;
      const pathParts = parentPath.split("/");
      let currentFolder = updatedTemplateData;

      for (const part of pathParts) {
        if (part) {
          const nextFolder = currentFolder.items.find(
            (item) => "folderName" in item && item.folderName === part
          ) as TemplateFolder;
          if (nextFolder) currentFolder = nextFolder;
        }
      }

      const folderIndex = currentFolder.items.findIndex(
        (item) => "folderName" in item && item.folderName === folder.folderName
      );

      if (folderIndex !== -1) {
        const updatedFolder = {
          ...currentFolder.items[folderIndex],
          folderName: newFolderName,
        } as TemplateFolder;
        currentFolder.items[folderIndex] = updatedFolder;

        const cleanParent = parentPath.replace(/^\/+|\/+$/g, "");
        const oldFolderPath = cleanParent
          ? `${cleanParent}/${folder.folderName}`
          : folder.folderName;
        const newFolderPath = cleanParent
          ? `${cleanParent}/${newFolderName}`
          : newFolderName;
        const oldPrefix = `${oldFolderPath}/`;
        const newPrefix = `${newFolderPath}/`;

        const { openFiles, activeFileId } = get();
        const updatedOpenFiles = openFiles.map((f) =>
          f.id.startsWith(oldPrefix)
            ? { ...f, id: newPrefix + f.id.slice(oldPrefix.length) }
            : f
        );
        const updatedActiveFileId =
          activeFileId && activeFileId.startsWith(oldPrefix)
            ? newPrefix + activeFileId.slice(oldPrefix.length)
            : activeFileId;

        set({
          templateData: updatedTemplateData,
          openFiles: updatedOpenFiles,
          activeFileId: updatedActiveFileId,
        });

        await saveTemplateData(updatedTemplateData);
        if (get().playgroundId !== activePlaygroundId) return;
        if (instance?.fs && oldFolderPath !== newFolderPath) {
          await instance.fs
            .rename(oldFolderPath, newFolderPath)
            .catch(() => undefined);
        }
        toast.success(`Renamed folder to: ${newFolderName}`);
      }
    } catch (error) {
      if (get().playgroundId !== activePlaygroundId) return;
      console.error("Error renaming folder:", error);
      toast.error("Failed to rename folder");
    }
  },

 updateFileContent: (fileId, content) => {
    set((state) => ({
      openFiles: state.openFiles.map((file) =>
        file.id === fileId
          ? {
              ...file,
              content,
              hasUnsavedChanges: content !== file.originalContent,
            }
          : file
      ),
      editorContent:
        fileId === state.activeFileId ? content : state.editorContent,
    }));
  },

}));
