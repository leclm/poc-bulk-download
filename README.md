<h1 align="center">POC - Bulk Download</h1>

## 📖 About

<p align="left">
  This project is a Proof of Concept (POC) for a bulk file download feature in a web application. It allows users to select multiple files from a list and download them together as a single ZIP file.
  
  The main goal of this project is to demonstrate technical skills related to file handling in the browser, background processing with Web Workers, performance considerations, and integration with different data sources (local JSON and external API).
</p>

## 🚀 Technologies Used

- **Frontend**: React.js + TypeScript  
- **Background Processing**: Web Workers  
- **ZIP Generation**: [JSZip](https://stuk.github.io/jszip/)   
- **Architecture**: Custom hooks for data fetching and background processing  
- **Data Sources**:
- Local JSON file (`remoteFiles.json`) 
  - [https://github.com/leclm/poc-bulk-download-files.git](https://github.com/leclm/poc-bulk-download-files.git)
- External API (via custom hook `usePexels`)
  - [https://www.pexels.com/api/documentation/](https://www.pexels.com/api/documentation/)

## 🎯 Installation & Setup

1. Clone the repository or open the folder on your machine:

   ```sh
   git clone https://github.com/leclm/poc-bulk-download.git
   cd poc-bulk-download
   ```

2. Install dependencies:

   ```sh
   npm install
   ```

3. Start the development server:

   ```sh
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

## 🛠️ Features

### Bulk File Selection
- Select individual files via checkbox  
- "Select all" functionality  
- Validation to prevent download without selection  

### ZIP Download
- Selected files are downloaded and packaged into a single `.zip` file  
- Files are fetched asynchronously  
- ZIP is generated client-side  

### Performance Optimization
- Uses Web Workers to avoid blocking the main thread  
- Displays real-time progress feedback during download  

### Multiple Data Sources
- Files loaded from:
  - A local JSON file (`remoteFiles.json`)
  - An external API via custom hook  
