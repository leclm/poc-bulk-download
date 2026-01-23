export type FileItem = {
  id: number;
  name: string;
  url: string;
};

export type WorkerResponse =
  | {
      type: 'PROGRESS';
      payload: {
        completed: number;
        total: number;
        current: string;
      };
    }
  | {
      type: 'DONE';
      payload: {
        blob: Blob;
      };
    }
  | {
      type: 'ERROR';
      payload: {
        message: string;
      };
    };