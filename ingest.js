const fs = require('fs').promises;
const path = require('path');

async function ingestDataset() {
  try {
    const datasetPath = path.join(__dirname, 'interview-assignment', 'dataset'); 
    const directories = await fs.readdir(datasetPath);
    const dbRecords = [];

    console.log(`Starting ingestion engine... Found ${directories.length} total potential targets.`);

    for (const dir of directories) {
      if (dir === '.DS_Store' || dir.startsWith('.')) continue;

      const dirPath = path.join(datasetPath, dir);
      const stat = await fs.stat(dirPath);

      if (stat.isDirectory()) {
        console.log(`Processing Meeting Segment: ${dir}...`);

        const filesInDir = await fs.readdir(dirPath);

        // Case-insensitive file matching
        const infoFile = filesInDir.find(f => f.toLowerCase().includes('info'));
        const summaryFile = filesInDir.find(f => f.toLowerCase().includes('summary'));
        const speakersFile = filesInDir.find(f => f.toLowerCase().includes('speakers.json'));
        const speakerMetaFile = filesInDir.find(f => f.toLowerCase().includes('meta'));
        const eventsFile = filesInDir.find(f => f.toLowerCase().includes('events'));
        const transcriptFile = filesInDir.find(f => f.toLowerCase().includes('transcript'));

        const info = infoFile ? await readJsonFile(path.join(dirPath, infoFile)) : null;
        const summary = summaryFile ? await readJsonFile(path.join(dirPath, summaryFile)) : null;
        const speakers = speakersFile ? await readJsonFile(path.join(dirPath, speakersFile)) : null;
        const speakerMeta = speakerMetaFile ? await readJsonFile(path.join(dirPath, speakerMetaFile)) : null;
        const events = eventsFile ? await readJsonFile(path.join(dirPath, eventsFile)) : null;
        const transcript = transcriptFile ? await readJsonFile(path.join(dirPath, transcriptFile)) : null;

        // --- Core Analytical Processing Engine ---
        let totalWords = 0;
        const speakerCounts = {};

        // 1. Target the correct transcript array container
        let transcriptLines = [];
        if (transcript && Array.isArray(transcript.data)) {
          transcriptLines = transcript.data; // Matches your exact "data" key structure
        } else if (Array.isArray(transcript)) {
          transcriptLines = transcript;
        } else if (transcript && typeof transcript === 'object') {
          transcriptLines = Object.values(transcript); 
        }

        // 2. Token Ingestion & Word Counter Loop using your data keys
        transcriptLines.forEach(line => {
          if (!line || typeof line !== 'object') return;
          
          // Map to your specific keys: "sentence" and "speaker_id" / "speaker_name"
          const textContent = line.sentence || line.text || line.content || "";
          const speakerId = line.speaker_name || line.speaker_id || "Unknown";
          
          const words = textContent.toString().trim().split(/\s+/).filter(w => w.length > 0).length;
          totalWords += words;
          
          if (speakerId !== undefined && speakerId !== null) {
            speakerCounts[speakerId] = (speakerCounts[speakerId] || 0) + words;
          }
        });

        // 3. Compute Vocal Percentage Ratios
        const speakerDistribution = {};
        for (const speaker in speakerCounts) {
          speakerDistribution[speaker] = totalWords > 0 
            ? ((speakerCounts[speaker] / totalWords) * 100).toFixed(2) + '%' 
            : '0%';
        }

        // 4. Compute Event Density Timeline Analytics
        const durationMinutes = (info && info.duration) ? info.duration / 60 : 1;
        const eventCount = Array.isArray(events) ? events.length : 0;
        const eventDensity = (eventCount / durationMinutes).toFixed(2);

        dbRecords.push({
          meetingId: dir,
          info,
          summary,
          speakers,
          speakerMeta,
          events,
          transcript, 
          analytics: {
            totalWords,
            speakerDistribution,
            eventDensityPerMin: parseFloat(eventDensity)
          }
        });
      }
    }

    await fs.writeFile(path.join(__dirname, 'database.json'), JSON.stringify(dbRecords, null, 2));
    console.log('\n==================================================================');
    console.log('Ingestion Pipeline Completed Successfully!');
    console.log('Data aggregated and written onto database.json.');
    console.log('==================================================================');
  } catch (error) {
    console.error('Pipeline Fault Detected during pipeline boot:', error);
  }
}

async function readJsonFile(filePath) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return null; 
  }
}

ingestDataset();