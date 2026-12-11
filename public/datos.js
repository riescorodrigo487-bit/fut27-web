
  var Module = typeof Module !== 'undefined' ? Module : {};

  if (!Module['expectedDataFileDownloads']) Module['expectedDataFileDownloads'] = 0;
  Module['expectedDataFileDownloads']++;
  (() => {
    // Do not attempt to redownload the virtual filesystem data when in a pthread or a Wasm Worker context.
    var isPthread = typeof ENVIRONMENT_IS_PTHREAD !== 'undefined' && ENVIRONMENT_IS_PTHREAD;
    var isWasmWorker = typeof ENVIRONMENT_IS_WASM_WORKER !== 'undefined' && ENVIRONMENT_IS_WASM_WORKER;
    if (isPthread || isWasmWorker) return;
    async function loadPackage(metadata) {

      var PACKAGE_PATH = '';
      if (typeof window === 'object') {
        PACKAGE_PATH = window['encodeURIComponent'](window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/')) + '/');
      } else if (typeof process === 'undefined' && typeof location !== 'undefined') {
        // web worker
        PACKAGE_PATH = encodeURIComponent(location.pathname.substring(0, location.pathname.lastIndexOf('/')) + '/');
      }
      var PACKAGE_NAME = 'C:/dev/fut27-wasm/salida/motor.data';
      var REMOTE_PACKAGE_BASE = 'motor.data';
      var REMOTE_PACKAGE_NAME = Module['locateFile'] ? Module['locateFile'](REMOTE_PACKAGE_BASE, '') : REMOTE_PACKAGE_BASE;
      var REMOTE_PACKAGE_SIZE = metadata['remote_package_size'];

      async function fetchRemotePackage(packageName, packageSize) {
        
        if (!Module['dataFileDownloads']) Module['dataFileDownloads'] = {};
        try {
          var response = await (Module['fetchDatos'] || fetch)(packageName);
        } catch (e) {
          throw new Error(`Network Error: ${packageName}`, {e});
        }
        if (!response.ok) {
          throw new Error(`${response.status}: ${response.url}`);
        }

        const chunks = [];
        const headers = response.headers;
        const total = Number(headers.get('Content-Length') || packageSize);
        let loaded = 0;

        Module['setStatus'] && Module['setStatus']('Downloading data...');
        const reader = response.body.getReader();

        while (1) {
          var {done, value} = await reader.read();
          if (done) break;
          chunks.push(value);
          loaded += value.length;
          Module['dataFileDownloads'][packageName] = {loaded, total};

          let totalLoaded = 0;
          let totalSize = 0;

          for (const download of Object.values(Module['dataFileDownloads'])) {
            totalLoaded += download.loaded;
            totalSize += download.total;
          }

          Module['setStatus'] && Module['setStatus'](`Downloading data... (${totalLoaded}/${totalSize})`);
        }

        const packageData = new Uint8Array(chunks.map((c) => c.length).reduce((a, b) => a + b, 0));
        let offset = 0;
        for (const chunk of chunks) {
          packageData.set(chunk, offset);
          offset += chunk.length;
        }
        return packageData.buffer;
      }

    async function runWithFS(Module) {

      function assert(check, msg) {
        if (!check) throw new Error(msg);
      }
Module['FS_createPath']("/", "datos", true, true);
Module['FS_createPath']("/datos", "databases", true, true);
Module['FS_createPath']("/datos/databases", "default", true, true);
Module['FS_createPath']("/datos/databases/default", "images_teams", true, true);
Module['FS_createPath']("/datos/databases/default/images_teams", "primeradivision", true, true);
Module['FS_createPath']("/datos", "media", true, true);
Module['FS_createPath']("/datos/media", "animations", true, true);
Module['FS_createPath']("/datos/media/animations", "ballcontrol", true, true);
Module['FS_createPath']("/datos/media/animations/ballcontrol", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/ballcontrol", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/ballcontrol/sprint", "lastditch", true, true);
Module['FS_createPath']("/datos/media/animations/ballcontrol", "walk", true, true);
Module['FS_createPath']("/datos/media/animations/ballcontrol/walk", "lastditch", true, true);
Module['FS_createPath']("/datos/media/animations", "celebration", true, true);
Module['FS_createPath']("/datos/media/animations/celebration", "happy_extreme", true, true);
Module['FS_createPath']("/datos/media/animations/celebration", "happy_normal", true, true);
Module['FS_createPath']("/datos/media/animations/celebration", "sad_normal", true, true);
Module['FS_createPath']("/datos/media/animations", "deflect", true, true);
Module['FS_createPath']("/datos/media/animations/deflect", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/deflect", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/deflect", "walk", true, true);
Module['FS_createPath']("/datos/media/animations/deflect/walk", "angled", true, true);
Module['FS_createPath']("/datos/media/animations", "highpass", true, true);
Module['FS_createPath']("/datos/media/animations/highpass", "dribble", true, true);
Module['FS_createPath']("/datos/media/animations/highpass", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/highpass/idle", "special", true, true);
Module['FS_createPath']("/datos/media/animations/highpass", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/highpass", "walk", true, true);
Module['FS_createPath']("/datos/media/animations/highpass/walk", "special", true, true);
Module['FS_createPath']("/datos/media/animations", "interfere", true, true);
Module['FS_createPath']("/datos/media/animations/interfere", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/interfere", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/interfere", "walk", true, true);
Module['FS_createPath']("/datos/media/animations", "movement", true, true);
Module['FS_createPath']("/datos/media/animations/movement", "dribble", true, true);
Module['FS_createPath']("/datos/media/animations/movement/dribble", "angled", true, true);
Module['FS_createPath']("/datos/media/animations/movement/dribble/angled", "newangles", true, true);
Module['FS_createPath']("/datos/media/animations/movement", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/movement/idle", "angled", true, true);
Module['FS_createPath']("/datos/media/animations/movement", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/movement/sprint", "newangles", true, true);
Module['FS_createPath']("/datos/media/animations/movement", "walk", true, true);
Module['FS_createPath']("/datos/media/animations/movement/walk", "angled", true, true);
Module['FS_createPath']("/datos/media/animations/movement/walk/angled", "newangles", true, true);
Module['FS_createPath']("/datos/media/animations", "movement_special", true, true);
Module['FS_createPath']("/datos/media/animations/movement_special", "dribble", true, true);
Module['FS_createPath']("/datos/media/animations/movement_special/dribble", "angled", true, true);
Module['FS_createPath']("/datos/media/animations/movement_special/dribble/angled", "special", true, true);
Module['FS_createPath']("/datos/media/animations/movement_special/dribble", "special", true, true);
Module['FS_createPath']("/datos/media/animations/movement_special", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/movement_special/idle", "special", true, true);
Module['FS_createPath']("/datos/media/animations", "pass", true, true);
Module['FS_createPath']("/datos/media/animations/pass", "dribble", true, true);
Module['FS_createPath']("/datos/media/animations/pass/dribble", "lastditch", true, true);
Module['FS_createPath']("/datos/media/animations/pass/dribble", "nonbase", true, true);
Module['FS_createPath']("/datos/media/animations/pass", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/pass/idle", "nonbase", true, true);
Module['FS_createPath']("/datos/media/animations/pass/idle", "special", true, true);
Module['FS_createPath']("/datos/media/animations/pass", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/pass/sprint", "lastditch", true, true);
Module['FS_createPath']("/datos/media/animations/pass/sprint", "nonbase", true, true);
Module['FS_createPath']("/datos/media/animations/pass", "walk", true, true);
Module['FS_createPath']("/datos/media/animations/pass/walk", "lastditch", true, true);
Module['FS_createPath']("/datos/media/animations/pass/walk", "nonbase", true, true);
Module['FS_createPath']("/datos/media/animations/pass/walk", "special", true, true);
Module['FS_createPath']("/datos/media/animations", "shot", true, true);
Module['FS_createPath']("/datos/media/animations/shot", "dribble", true, true);
Module['FS_createPath']("/datos/media/animations/shot/dribble", "angled", true, true);
Module['FS_createPath']("/datos/media/animations/shot", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/shot", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/shot", "walk", true, true);
Module['FS_createPath']("/datos/media/animations/shot/walk", "angled", true, true);
Module['FS_createPath']("/datos/media/animations", "sliding", true, true);
Module['FS_createPath']("/datos/media/animations/sliding", "dribble", true, true);
Module['FS_createPath']("/datos/media/animations/sliding/dribble", "angled", true, true);
Module['FS_createPath']("/datos/media/animations/sliding", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/sliding", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/sliding", "walk", true, true);
Module['FS_createPath']("/datos/media/animations", "special", true, true);
Module['FS_createPath']("/datos/media/animations", "templates", true, true);
Module['FS_createPath']("/datos/media/animations", "trap", true, true);
Module['FS_createPath']("/datos/media/animations/trap", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/trap/idle", "highballs", true, true);
Module['FS_createPath']("/datos/media/animations/trap", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/trap/sprint", "highballs", true, true);
Module['FS_createPath']("/datos/media/animations/trap/sprint", "lastditch", true, true);
Module['FS_createPath']("/datos/media/animations/trap", "walk", true, true);
Module['FS_createPath']("/datos/media/animations/trap/walk", "highballs", true, true);
Module['FS_createPath']("/datos/media/animations/trap/walk", "lastditch", true, true);
Module['FS_createPath']("/datos/media/animations", "trip", true, true);
Module['FS_createPath']("/datos/media/animations/trip", "trip_t1", true, true);
Module['FS_createPath']("/datos/media/animations/trip/trip_t1", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/trip/trip_t1", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/trip/trip_t1", "walk", true, true);
Module['FS_createPath']("/datos/media/animations/trip", "trip_t2", true, true);
Module['FS_createPath']("/datos/media/animations/trip/trip_t2", "dribble", true, true);
Module['FS_createPath']("/datos/media/animations/trip/trip_t2", "idle", true, true);
Module['FS_createPath']("/datos/media/animations/trip/trip_t2", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/trip", "trip_t3", true, true);
Module['FS_createPath']("/datos/media/animations/trip/trip_t3", "sprint", true, true);
Module['FS_createPath']("/datos/media/animations/trip/trip_t3", "walk", true, true);
Module['FS_createPath']("/datos/media", "blunted", true, true);
Module['FS_createPath']("/datos/media/blunted", "gui2", true, true);
Module['FS_createPath']("/datos/media", "menu", true, true);
Module['FS_createPath']("/datos/media/menu", "backgrounds", true, true);
Module['FS_createPath']("/datos/media/menu", "main", true, true);
Module['FS_createPath']("/datos/media/menu", "radar", true, true);
Module['FS_createPath']("/datos/media", "objects", true, true);
Module['FS_createPath']("/datos/media/objects", "balls", true, true);
Module['FS_createPath']("/datos/media/objects", "lighting", true, true);
Module['FS_createPath']("/datos/media/objects", "menu", true, true);
Module['FS_createPath']("/datos/media/objects", "officials", true, true);
Module['FS_createPath']("/datos/media/objects", "players", true, true);
Module['FS_createPath']("/datos/media/objects/players", "hairstyles", true, true);
Module['FS_createPath']("/datos/media/objects/players", "models", true, true);
Module['FS_createPath']("/datos/media/objects/players", "textures", true, true);
Module['FS_createPath']("/datos/media/objects/players/textures", "hair", true, true);
Module['FS_createPath']("/datos/media/objects", "stadiums", true, true);
Module['FS_createPath']("/datos/media/objects/stadiums", "test", true, true);
Module['FS_createPath']("/datos/media", "shaders", true, true);
Module['FS_createPath']("/datos/media", "textures", true, true);
Module['FS_createPath']("/datos/media/textures", "adboards", true, true);
Module['FS_createPath']("/datos/media/textures", "concrete", true, true);
Module['FS_createPath']("/datos/media/textures", "pitch", true, true);
Module['FS_createPath']("/datos/media/textures", "stadium", true, true);

        var PACKAGE_UUID = metadata['package_uuid'];
        var IDB_RO = "readonly";
        var IDB_RW = "readwrite";
        var DB_NAME = "EM_PRELOAD_CACHE";
        var DB_VERSION = 1;
        var METADATA_STORE_NAME = 'METADATA';
        var PACKAGE_STORE_NAME = 'PACKAGES';

        async function openDatabase() {
          if (typeof indexedDB === 'undefined') {
            throw new Error('using IndexedDB to cache data can only be done on a web page or in a web worker');
          }
          return new Promise((resolve, reject) => {
            var openRequest = indexedDB.open(DB_NAME, DB_VERSION);
            openRequest.onupgradeneeded = (event) => {
              var db = /** @type {IDBDatabase} */ (event.target.result);

              if (db.objectStoreNames.contains(PACKAGE_STORE_NAME)) {
                db.deleteObjectStore(PACKAGE_STORE_NAME);
              }
              var packages = db.createObjectStore(PACKAGE_STORE_NAME);

              if (db.objectStoreNames.contains(METADATA_STORE_NAME)) {
                db.deleteObjectStore(METADATA_STORE_NAME);
              }
              var metadata = db.createObjectStore(METADATA_STORE_NAME);
            };
            openRequest.onsuccess = (event) => {
              var db = /** @type {IDBDatabase} */ (event.target.result);
              resolve(db);
            };
            openRequest.onerror = reject;
          });
        }

        // This is needed as chromium has a limit on per-entry files in IndexedDB
        // https://cs.chromium.org/chromium/src/content/renderer/indexed_db/webidbdatabase_impl.cc?type=cs&sq=package:chromium&g=0&l=177
        // https://cs.chromium.org/chromium/src/out/Debug/gen/third_party/blink/public/mojom/indexeddb/indexeddb.mojom.h?type=cs&sq=package:chromium&g=0&l=60
        // We set the chunk size to 64MB to stay well-below the limit
        var CHUNK_SIZE = 64 * 1024 * 1024;

        async function cacheRemotePackage(db, packageName, packageData, packageMeta) {
          var transactionPackages = db.transaction([PACKAGE_STORE_NAME], IDB_RW);
          var packages = transactionPackages.objectStore(PACKAGE_STORE_NAME);
          var chunkSliceStart = 0;
          var nextChunkSliceStart = 0;
          var chunkCount = Math.ceil(packageData.byteLength / CHUNK_SIZE);
          var finishedChunks = 0;

          return new Promise((resolve, reject) => {
            for (var chunkId = 0; chunkId < chunkCount; chunkId++) {
              nextChunkSliceStart += CHUNK_SIZE;
              var putPackageRequest = packages.put(
                packageData.slice(chunkSliceStart, nextChunkSliceStart),
                `package/${packageName}/${chunkId}`
              );
              chunkSliceStart = nextChunkSliceStart;
              putPackageRequest.onsuccess = (event) => {
                finishedChunks++;
                if (finishedChunks == chunkCount) {
                  var transaction_metadata = db.transaction(
                    [METADATA_STORE_NAME],
                    IDB_RW
                  );
                  var metadata = transaction_metadata.objectStore(METADATA_STORE_NAME);
                  var putMetadataRequest = metadata.put(
                    {
                      'uuid': packageMeta.uuid,
                      'chunkCount': chunkCount
                    },
                    `metadata/${packageName}`
                  );
                  putMetadataRequest.onsuccess = (event) => resolve(packageData);
                  putMetadataRequest.onerror = reject;
                }
              };
              putPackageRequest.onerror = reject;
            }
          });
        }

        /*
         * Check if there's a cached package, and if so whether it's the latest available.
         * Resolves to the cached metadata, or `null` if it is missing or out-of-date.
         */
        async function checkCachedPackage(db, packageName) {
          var transaction = db.transaction([METADATA_STORE_NAME], IDB_RO);
          var metadata = transaction.objectStore(METADATA_STORE_NAME);
          var getRequest = metadata.get(`metadata/${packageName}`);
          return new Promise((resolve, reject) => {
            getRequest.onsuccess = (event) => {
              var result = event.target.result;
              if (result && PACKAGE_UUID === result['uuid']) {
                resolve(result);
              } else {
                resolve(null);
              }
            }
            getRequest.onerror = reject;
          });
        }

        async function fetchCachedPackage(db, packageName, metadata) {
          var transaction = db.transaction([PACKAGE_STORE_NAME], IDB_RO);
          var packages = transaction.objectStore(PACKAGE_STORE_NAME);

          var chunksDone = 0;
          var totalSize = 0;
          var chunkCount = metadata['chunkCount'];
          var chunks = new Array(chunkCount);

          return new Promise((resolve, reject) => {
            for (var chunkId = 0; chunkId < chunkCount; chunkId++) {
              var getRequest = packages.get(`package/${packageName}/${chunkId}`);
              getRequest.onsuccess = (event) => {
                if (!event.target.result) {
                  reject(`CachedPackageNotFound for: ${packageName}`);
                  return;
                }
                // If there's only 1 chunk, there's nothing to concatenate it with so we can just return it now
                if (chunkCount == 1) {
                  resolve(event.target.result);
                } else {
                  chunksDone++;
                  totalSize += event.target.result.byteLength;
                  chunks.push(event.target.result);
                  if (chunksDone == chunkCount) {
                    if (chunksDone == 1) {
                      resolve(event.target.result);
                    } else {
                      var tempTyped = new Uint8Array(totalSize);
                      var byteOffset = 0;
                      for (var chunkId in chunks) {
                        var buffer = chunks[chunkId];
                        tempTyped.set(new Uint8Array(buffer), byteOffset);
                        byteOffset += buffer.byteLength;
                        buffer = undefined;
                      }
                      chunks = undefined;
                      resolve(tempTyped.buffer);
                      tempTyped = undefined;
                    }
                  }
                }
              };
              getRequest.onerror = reject;
            }
          });
        }

      async function processPackageData(arrayBuffer) {
        assert(arrayBuffer, 'Loading data file failed.');
        assert(arrayBuffer.constructor.name === ArrayBuffer.name, 'bad input to processPackageData ' + arrayBuffer.constructor.name);
        var byteArray = new Uint8Array(arrayBuffer);
        var curr;
        // Reuse the bytearray from the XHR as the source for file reads.
          for (var file of metadata['files']) {
            var name = file['filename'];
            var data = byteArray.subarray(file['start'], file['end']);
            // canOwn this data in the filesystem, it is a slice into the heap that will never change
        Module['FS_createDataFile'](name, null, data, true, true, true);
          }
          Module['removeRunDependency']('datafile_C:/dev/fut27-wasm/salida/motor.data');
      }
      Module['addRunDependency']('datafile_C:/dev/fut27-wasm/salida/motor.data');

      if (!Module['preloadResults']) Module['preloadResults'] = {};

        async function preloadFallback(error) {
          console.error(error);
          console.error('falling back to default preload behavior');
          await processPackageData(await fetchRemotePackage(REMOTE_PACKAGE_NAME, REMOTE_PACKAGE_SIZE));
        }

        try {
          var db = await openDatabase();
          var pkgMetadata = await checkCachedPackage(db, PACKAGE_PATH + PACKAGE_NAME);
          var useCached = !!pkgMetadata;
          Module['preloadResults'][PACKAGE_NAME] = {fromCache: useCached};
          if (useCached) {
            await processPackageData(await fetchCachedPackage(db, PACKAGE_PATH + PACKAGE_NAME, pkgMetadata));
          } else {
            var packageData = await fetchRemotePackage(REMOTE_PACKAGE_NAME, REMOTE_PACKAGE_SIZE);
            try {
              await processPackageData(await cacheRemotePackage(db, PACKAGE_PATH + PACKAGE_NAME, packageData, {uuid:PACKAGE_UUID}))
            } catch (error) {
              console.error(error);
              await processPackageData(packageData);
            }
          }
        } catch(e) {
          await preloadFallback(e);
        }

        Module['setStatus'] && Module['setStatus']('Downloading...');

    }
    // Detect whether the module JS file has already been loaded.
    if (Module['FS_createPath']) {
      runWithFS(Module);
    } else {
      if (!Module['preRun']) Module['preRun'] = [];
      Module['preRun'].push(runWithFS); // FS is not initialized yet, wait for it
    }

    }
    loadPackage({"files": [{"filename": "/datos/databases/default/images_teams/primeradivision/fcbarcelona_kit_02.bmp", "start": 0, "end": 4194358}, {"filename": "/datos/databases/default/images_teams/primeradivision/fcbarcelona_logo.bmp", "start": 4194358, "end": 4259948}, {"filename": "/datos/databases/default/images_teams/primeradivision/realmadrid_kit_02.bmp", "start": 4259948, "end": 8454306}, {"filename": "/datos/databases/default/images_teams/primeradivision/realmadrid_logo.bmp", "start": 8454306, "end": 8519896}, {"filename": "/datos/fuente.ttf", "start": 8519896, "end": 8549640}, {"filename": "/datos/media/animations/ballcontrol/idle/000.anim", "start": 8549640, "end": 8552110}, {"filename": "/datos/media/animations/ballcontrol/idle/000_accel.anim", "start": 8552110, "end": 8555214}, {"filename": "/datos/media/animations/ballcontrol/idle/000_accel_close.anim", "start": 8555214, "end": 8558238}, {"filename": "/datos/media/animations/ballcontrol/idle/000_accel_far.anim", "start": 8558238, "end": 8561574}, {"filename": "/datos/media/animations/ballcontrol/idle/020.anim", "start": 8561574, "end": 8563932}, {"filename": "/datos/media/animations/ballcontrol/idle/020_accel_far.anim", "start": 8563932, "end": 8567354}, {"filename": "/datos/media/animations/ballcontrol/idle/045.anim", "start": 8567354, "end": 8569545}, {"filename": "/datos/media/animations/ballcontrol/idle/045_accel.anim", "start": 8569545, "end": 8572900}, {"filename": "/datos/media/animations/ballcontrol/idle/090.anim", "start": 8572900, "end": 8575053}, {"filename": "/datos/media/animations/ballcontrol/idle/090_accel.anim", "start": 8575053, "end": 8578248}, {"filename": "/datos/media/animations/ballcontrol/idle/090_accel_far.anim", "start": 8578248, "end": 8582100}, {"filename": "/datos/media/animations/ballcontrol/idle/135.anim", "start": 8582100, "end": 8585248}, {"filename": "/datos/media/animations/ballcontrol/idle/135_accel.anim", "start": 8585248, "end": 8588754}, {"filename": "/datos/media/animations/ballcontrol/idle/180.anim", "start": 8588754, "end": 8592459}, {"filename": "/datos/media/animations/ballcontrol/idle/180_accel.anim", "start": 8592459, "end": 8595844}, {"filename": "/datos/media/animations/ballcontrol/sprint/000.anim", "start": 8595844, "end": 8599794}, {"filename": "/datos/media/animations/ballcontrol/sprint/000_close.anim", "start": 8599794, "end": 8602594}, {"filename": "/datos/media/animations/ballcontrol/sprint/000_decel.anim", "start": 8602594, "end": 8606555}, {"filename": "/datos/media/animations/ballcontrol/sprint/020_decel.anim", "start": 8606555, "end": 8610428}, {"filename": "/datos/media/animations/ballcontrol/sprint/020_right_nondecel_stretch.anim", "start": 8610428, "end": 8614157}, {"filename": "/datos/media/animations/ballcontrol/sprint/045_decel.anim", "start": 8614157, "end": 8618813}, {"filename": "/datos/media/animations/ballcontrol/sprint/090_decel_decel.anim", "start": 8618813, "end": 8624430}, {"filename": "/datos/media/animations/ballcontrol/sprint/135_decel_decel_decel.anim", "start": 8624430, "end": 8630124}, {"filename": "/datos/media/animations/ballcontrol/sprint/180_decel_decel_decel.anim", "start": 8630124, "end": 8635621}, {"filename": "/datos/media/animations/ballcontrol/sprint/lastditch/020_decel_stretch.anim", "start": 8635621, "end": 8638534}, {"filename": "/datos/media/animations/ballcontrol/walk/000.anim", "start": 8638534, "end": 8641570}, {"filename": "/datos/media/animations/ballcontrol/walk/000_accel.anim", "start": 8641570, "end": 8644668}, {"filename": "/datos/media/animations/ballcontrol/walk/000_accel_ballright.anim", "start": 8644668, "end": 8647866}, {"filename": "/datos/media/animations/ballcontrol/walk/000_accel_close.anim", "start": 8647866, "end": 8650933}, {"filename": "/datos/media/animations/ballcontrol/walk/000_close.anim", "start": 8650933, "end": 8653648}, {"filename": "/datos/media/animations/ballcontrol/walk/000_decel_decel.anim", "start": 8653648, "end": 8657377}, {"filename": "/datos/media/animations/ballcontrol/walk/020_accel.anim", "start": 8657377, "end": 8660482}, {"filename": "/datos/media/animations/ballcontrol/walk/020_accel_close.anim", "start": 8660482, "end": 8663557}, {"filename": "/datos/media/animations/ballcontrol/walk/020_decel_decel.anim", "start": 8663557, "end": 8667338}, {"filename": "/datos/media/animations/ballcontrol/walk/020_left.anim", "start": 8667338, "end": 8670415}, {"filename": "/datos/media/animations/ballcontrol/walk/020_left_close.anim", "start": 8670415, "end": 8673589}, {"filename": "/datos/media/animations/ballcontrol/walk/045.anim", "start": 8673589, "end": 8677848}, {"filename": "/datos/media/animations/ballcontrol/walk/045_accel_2step.anim", "start": 8677848, "end": 8681996}, {"filename": "/datos/media/animations/ballcontrol/walk/045_decel_decel.anim", "start": 8681996, "end": 8685672}, {"filename": "/datos/media/animations/ballcontrol/walk/090_decel_decel.anim", "start": 8685672, "end": 8689347}, {"filename": "/datos/media/animations/ballcontrol/walk/090_strongfoot.anim", "start": 8689347, "end": 8694792}, {"filename": "/datos/media/animations/ballcontrol/walk/135_decel_decel.anim", "start": 8694792, "end": 8699601}, {"filename": "/datos/media/animations/ballcontrol/walk/180_decel.anim", "start": 8699601, "end": 8704820}, {"filename": "/datos/media/animations/ballcontrol/walk/180_decel_decel.anim", "start": 8704820, "end": 8709184}, {"filename": "/datos/media/animations/ballcontrol/walk/lastditch/045_left_decel_far.anim", "start": 8709184, "end": 8713363}, {"filename": "/datos/media/animations/base.anim.util", "start": 8713363, "end": 8714632}, {"filename": "/datos/media/animations/base.inverse.anim.util", "start": 8714632, "end": 8715902}, {"filename": "/datos/media/animations/celebration/happy_extreme/000_decel_decel.anim", "start": 8715902, "end": 8722583}, {"filename": "/datos/media/animations/celebration/happy_normal/000.anim", "start": 8722583, "end": 8725223}, {"filename": "/datos/media/animations/celebration/sad_normal/000.anim", "start": 8725223, "end": 8727211}, {"filename": "/datos/media/animations/deflect/idle/000_ground_holdball.anim", "start": 8727211, "end": 8731130}, {"filename": "/datos/media/animations/deflect/idle/000_high_deflect_close.anim", "start": 8731130, "end": 8734084}, {"filename": "/datos/media/animations/deflect/idle/000_high_deflect_far.anim", "start": 8734084, "end": 8740300}, {"filename": "/datos/media/animations/deflect/idle/000_high_deflect_sideclose.anim", "start": 8740300, "end": 8744500}, {"filename": "/datos/media/animations/deflect/idle/000_high_holdball.anim", "start": 8744500, "end": 8747892}, {"filename": "/datos/media/animations/deflect/idle/000_kneeheight_holdball.anim", "start": 8747892, "end": 8750778}, {"filename": "/datos/media/animations/deflect/idle/000_trunk_holdball.anim", "start": 8750778, "end": 8753863}, {"filename": "/datos/media/animations/deflect/idle/090_ground_deflect_far.anim", "start": 8753863, "end": 8758487}, {"filename": "/datos/media/animations/deflect/idle/090_ground_holdball_close.anim", "start": 8758487, "end": 8763362}, {"filename": "/datos/media/animations/deflect/idle/090_high_deflect_far.anim", "start": 8763362, "end": 8767836}, {"filename": "/datos/media/animations/deflect/idle/090_midheight_deflect_far.anim", "start": 8767836, "end": 8773557}, {"filename": "/datos/media/animations/deflect/idle/090_midheight_holdball_close.anim", "start": 8773557, "end": 8778352}, {"filename": "/datos/media/animations/deflect/idle/090_trunk_deflect_far.anim", "start": 8778352, "end": 8783638}, {"filename": "/datos/media/animations/deflect/sprint/000_ground_deflect_far.anim", "start": 8783638, "end": 8787494}, {"filename": "/datos/media/animations/deflect/sprint/000_ground_holdball.anim", "start": 8787494, "end": 8792304}, {"filename": "/datos/media/animations/deflect/sprint/000_ground_holdball_ballside.anim", "start": 8792304, "end": 8796060}, {"filename": "/datos/media/animations/deflect/walk/000_ground_holdball_close.anim", "start": 8796060, "end": 8800535}, {"filename": "/datos/media/animations/deflect/walk/000_kneeheight_holdball_close.anim", "start": 8800535, "end": 8803774}, {"filename": "/datos/media/animations/deflect/walk/000_trunk_holdball_close.anim", "start": 8803774, "end": 8807570}, {"filename": "/datos/media/animations/deflect/walk/045_kneeheight_deflect_far.anim", "start": 8807570, "end": 8812108}, {"filename": "/datos/media/animations/deflect/walk/angled/090_ground_deflect_far.anim", "start": 8812108, "end": 8817555}, {"filename": "/datos/media/animations/deflect/walk/angled/090_ground_holdball_close.anim", "start": 8817555, "end": 8821782}, {"filename": "/datos/media/animations/deflect/walk/angled/090_high_deflect_far.anim", "start": 8821782, "end": 8826909}, {"filename": "/datos/media/animations/deflect/walk/angled/090_high_holdball_close.anim", "start": 8826909, "end": 8831062}, {"filename": "/datos/media/animations/deflect/walk/angled/090_midheight_deflect_far.anim", "start": 8831062, "end": 8836629}, {"filename": "/datos/media/animations/deflect/walk/angled/090_midheight_holdball_close.anim", "start": 8836629, "end": 8840899}, {"filename": "/datos/media/animations/deflect/walk/angled/090_trunk_deflect_far.anim", "start": 8840899, "end": 8845958}, {"filename": "/datos/media/animations/deflect/walk/angled/090_trunk_holdball_close.anim", "start": 8845958, "end": 8849921}, {"filename": "/datos/media/animations/highpass/dribble/000.anim", "start": 8849921, "end": 8854980}, {"filename": "/datos/media/animations/highpass/idle/000_long.anim", "start": 8854980, "end": 8861558}, {"filename": "/datos/media/animations/highpass/idle/020.anim", "start": 8861558, "end": 8866504}, {"filename": "/datos/media/animations/highpass/idle/090.anim", "start": 8866504, "end": 8871436}, {"filename": "/datos/media/animations/highpass/idle/special/000_throw.anim", "start": 8871436, "end": 8875072}, {"filename": "/datos/media/animations/highpass/idle/special/045_throw.anim", "start": 8875072, "end": 8878871}, {"filename": "/datos/media/animations/highpass/sprint/090.anim", "start": 8878871, "end": 8884479}, {"filename": "/datos/media/animations/highpass/sprint/090_slide.anim", "start": 8884479, "end": 8888088}, {"filename": "/datos/media/animations/highpass/walk/000.anim", "start": 8888088, "end": 8892503}, {"filename": "/datos/media/animations/highpass/walk/000_long.anim", "start": 8892503, "end": 8899631}, {"filename": "/datos/media/animations/highpass/walk/045_air_left.anim", "start": 8899631, "end": 8904384}, {"filename": "/datos/media/animations/highpass/walk/080.anim", "start": 8904384, "end": 8908307}, {"filename": "/datos/media/animations/highpass/walk/090_long.anim", "start": 8908307, "end": 8914589}, {"filename": "/datos/media/animations/highpass/walk/180_turn.anim", "start": 8914589, "end": 8919248}, {"filename": "/datos/media/animations/highpass/walk/special/000_throw.anim", "start": 8919248, "end": 8923713}, {"filename": "/datos/media/animations/interfere/idle/000_front.anim", "start": 8923713, "end": 8926944}, {"filename": "/datos/media/animations/interfere/idle/000_header_jump.anim", "start": 8926944, "end": 8932684}, {"filename": "/datos/media/animations/interfere/idle/000_side.anim", "start": 8932684, "end": 8935870}, {"filename": "/datos/media/animations/interfere/sprint/000_header_jump.anim", "start": 8935870, "end": 8941556}, {"filename": "/datos/media/animations/interfere/sprint/000_reach.anim", "start": 8941556, "end": 8946537}, {"filename": "/datos/media/animations/interfere/walk/000_decel_side_behind.anim", "start": 8946537, "end": 8951531}, {"filename": "/datos/media/animations/interfere/walk/000_stretch.anim", "start": 8951531, "end": 8954331}, {"filename": "/datos/media/animations/movement/dribble/045_decel.anim", "start": 8954331, "end": 8956695}, {"filename": "/datos/media/animations/movement/dribble/090_decel.anim", "start": 8956695, "end": 8959103}, {"filename": "/datos/media/animations/movement/dribble/135.anim", "start": 8959103, "end": 8962806}, {"filename": "/datos/media/animations/movement/dribble/135_decel.anim", "start": 8962806, "end": 8966193}, {"filename": "/datos/media/animations/movement/dribble/180_decel.anim", "start": 8966193, "end": 8970133}, {"filename": "/datos/media/animations/movement/dribble/angled/D045.anim", "start": 8970133, "end": 8973373}, {"filename": "/datos/media/animations/movement/dribble/angled/D045_decel.anim", "start": 8973373, "end": 8975226}, {"filename": "/datos/media/animations/movement/dribble/angled/D135_045_decel.anim", "start": 8975226, "end": 8977726}, {"filename": "/datos/media/animations/movement/dribble/angled/D135_decel.anim", "start": 8977726, "end": 8980306}, {"filename": "/datos/media/animations/movement/dribble/angled/D135_to_D045_045.anim", "start": 8980306, "end": 8983704}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D000_to_D045.anim", "start": 8983704, "end": 8986745}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D000_to_D045_045.anim", "start": 8986745, "end": 8989877}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D000_to_D045_090_left.anim", "start": 8989877, "end": 8993151}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D000_to_D135_090.anim", "start": 8993151, "end": 8996175}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D000_to_D135_135.anim", "start": 8996175, "end": 8999723}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D045_to_D135.anim", "start": 8999723, "end": 9002407}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D135_045.anim", "start": 9002407, "end": 9004899}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D135_to_D-135_left.anim", "start": 9004899, "end": 9007001}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D135_to_D045_000.anim", "start": 9007001, "end": 9010246}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D135_to_D045_000_accel.anim", "start": 9010246, "end": 9013493}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D135_to_D045_045_accel.anim", "start": 9013493, "end": 9016891}, {"filename": "/datos/media/animations/movement/dribble/angled/newangles/D135_to_D045_045_left.anim", "start": 9016891, "end": 9019537}, {"filename": "/datos/media/animations/movement/idle/000_accel.anim", "start": 9019537, "end": 9022549}, {"filename": "/datos/media/animations/movement/idle/000_idlelevel1.anim", "start": 9022549, "end": 9024784}, {"filename": "/datos/media/animations/movement/idle/045_accel.anim", "start": 9024784, "end": 9027804}, {"filename": "/datos/media/animations/movement/idle/090_accel.anim", "start": 9027804, "end": 9030816}, {"filename": "/datos/media/animations/movement/idle/135_accel.anim", "start": 9030816, "end": 9033909}, {"filename": "/datos/media/animations/movement/idle/180_accel.anim", "start": 9033909, "end": 9037010}, {"filename": "/datos/media/animations/movement/idle/angled/D045_090_accel.anim", "start": 9037010, "end": 9039782}, {"filename": "/datos/media/animations/movement/idle/angled/D045_135_accel.anim", "start": 9039782, "end": 9042562}, {"filename": "/datos/media/animations/movement/idle/angled/D045_180_accel.anim", "start": 9042562, "end": 9045458}, {"filename": "/datos/media/animations/movement/sprint/000_decel_decel_decel_todo.anim", "start": 9045458, "end": 9049774}, {"filename": "/datos/media/animations/movement/sprint/000_idlelevel1.anim", "start": 9049774, "end": 9052924}, {"filename": "/datos/media/animations/movement/sprint/135_decel_decel_decel.anim", "start": 9052924, "end": 9057494}, {"filename": "/datos/media/animations/movement/sprint/newangles/D000_to_D045_045_left_decel_decel.anim", "start": 9057494, "end": 9059909}, {"filename": "/datos/media/animations/movement/sprint/newangles/D000_to_D045_decel.anim", "start": 9059909, "end": 9062470}, {"filename": "/datos/media/animations/movement/sprint/newangles/D045_decel_left.anim", "start": 9062470, "end": 9065829}, {"filename": "/datos/media/animations/movement/walk/000_accel.anim", "start": 9065829, "end": 9069036}, {"filename": "/datos/media/animations/movement/walk/045.anim", "start": 9069036, "end": 9071629}, {"filename": "/datos/media/animations/movement/walk/045_accel.anim", "start": 9071629, "end": 9074414}, {"filename": "/datos/media/animations/movement/walk/090_left_decel.anim", "start": 9074414, "end": 9078004}, {"filename": "/datos/media/animations/movement/walk/135_decel.anim", "start": 9078004, "end": 9081750}, {"filename": "/datos/media/animations/movement/walk/angled/D045_to_D000_accel.anim", "start": 9081750, "end": 9084774}, {"filename": "/datos/media/animations/movement/walk/angled/newangles/D000_to_D045.anim", "start": 9084774, "end": 9087813}, {"filename": "/datos/media/animations/movement/walk/angled/newangles/D045_045.anim", "start": 9087813, "end": 9090459}, {"filename": "/datos/media/animations/movement/walk/angled/newangles/D045_to_D000.anim", "start": 9090459, "end": 9092876}, {"filename": "/datos/media/animations/movement/walk/angled/newangles/D045_to_D000_045_accel.anim", "start": 9092876, "end": 9095835}, {"filename": "/datos/media/animations/movement/walk/angled/newangles/D045_to_D000_accel.anim", "start": 9095835, "end": 9098779}, {"filename": "/datos/media/animations/movement/walk/angled/newangles/D045_to_D135_decel.anim", "start": 9098779, "end": 9101126}, {"filename": "/datos/media/animations/movement_special/dribble/angled/special/D000_to_D135_180_holdball.anim", "start": 9101126, "end": 9104553}, {"filename": "/datos/media/animations/movement_special/dribble/angled/special/D135_decel_holdball.anim", "start": 9104553, "end": 9107141}, {"filename": "/datos/media/animations/movement_special/dribble/angled/special/D135_holdball.anim", "start": 9107141, "end": 9109838}, {"filename": "/datos/media/animations/movement_special/dribble/angled/special/D135_left_holdball.anim", "start": 9109838, "end": 9112226}, {"filename": "/datos/media/animations/movement_special/dribble/angled/special/D135_to_D000_holdball.anim", "start": 9112226, "end": 9115026}, {"filename": "/datos/media/animations/movement_special/dribble/special/000_decel_holdball.anim", "start": 9115026, "end": 9117530}, {"filename": "/datos/media/animations/movement_special/dribble/special/000_holdball.anim", "start": 9117530, "end": 9120498}, {"filename": "/datos/media/animations/movement_special/dribble/special/090_decel_holdball.anim", "start": 9120498, "end": 9123433}, {"filename": "/datos/media/animations/movement_special/idle/special/000_accel_holdball.anim", "start": 9123433, "end": 9126579}, {"filename": "/datos/media/animations/movement_special/idle/special/000_back_to_front_holdball.anim", "start": 9126579, "end": 9128793}, {"filename": "/datos/media/animations/movement_special/idle/special/000_holdball.anim", "start": 9128793, "end": 9130546}, {"filename": "/datos/media/animations/movement_special/idle/special/000_stand_up_from_back.anim", "start": 9130546, "end": 9134927}, {"filename": "/datos/media/animations/movement_special/idle/special/000_stand_up_from_front.anim", "start": 9134927, "end": 9138886}, {"filename": "/datos/media/animations/movement_special/idle/special/000_stand_up_from_front_holdball.anim", "start": 9138886, "end": 9142822}, {"filename": "/datos/media/animations/movement_special/idle/special/045_holdball.anim", "start": 9142822, "end": 9144819}, {"filename": "/datos/media/animations/movement_special/idle/special/135_accel_holdball.anim", "start": 9144819, "end": 9147656}, {"filename": "/datos/media/animations/pass/dribble/180_turn.anim", "start": 9147656, "end": 9152700}, {"filename": "/datos/media/animations/pass/dribble/lastditch/090_decel_ballside.anim", "start": 9152700, "end": 9157749}, {"filename": "/datos/media/animations/pass/dribble/lastditch/090_decel_ballside_otherside.anim", "start": 9157749, "end": 9161470}, {"filename": "/datos/media/animations/pass/dribble/nonbase/090_highball.anim", "start": 9161470, "end": 9166379}, {"filename": "/datos/media/animations/pass/idle/000.anim", "start": 9166379, "end": 9170642}, {"filename": "/datos/media/animations/pass/idle/090.anim", "start": 9170642, "end": 9174412}, {"filename": "/datos/media/animations/pass/idle/180.anim", "start": 9174412, "end": 9179168}, {"filename": "/datos/media/animations/pass/idle/nonbase/000_header.anim", "start": 9179168, "end": 9182726}, {"filename": "/datos/media/animations/pass/idle/nonbase/000_header_jump_backwards.anim", "start": 9182726, "end": 9188529}, {"filename": "/datos/media/animations/pass/idle/nonbase/000_header_jump_forwards.anim", "start": 9188529, "end": 9194411}, {"filename": "/datos/media/animations/pass/idle/nonbase/070_header_jump.anim", "start": 9194411, "end": 9200105}, {"filename": "/datos/media/animations/pass/idle/nonbase/090_header.anim", "start": 9200105, "end": 9202842}, {"filename": "/datos/media/animations/pass/idle/nonbase/090_kneeheight.anim", "start": 9202842, "end": 9206885}, {"filename": "/datos/media/animations/pass/idle/nonbase/135_header_jump.anim", "start": 9206885, "end": 9212847}, {"filename": "/datos/media/animations/pass/idle/special/000_throw.anim", "start": 9212847, "end": 9216547}, {"filename": "/datos/media/animations/pass/idle/special/045_throw.anim", "start": 9216547, "end": 9220410}, {"filename": "/datos/media/animations/pass/sprint/000.anim", "start": 9220410, "end": 9226430}, {"filename": "/datos/media/animations/pass/sprint/045.anim", "start": 9226430, "end": 9231318}, {"filename": "/datos/media/animations/pass/sprint/090.anim", "start": 9231318, "end": 9237358}, {"filename": "/datos/media/animations/pass/sprint/180.anim", "start": 9237358, "end": 9244610}, {"filename": "/datos/media/animations/pass/sprint/lastditch/000_reach.anim", "start": 9244610, "end": 9249729}, {"filename": "/datos/media/animations/pass/sprint/lastditch/090_slide.anim", "start": 9249729, "end": 9253489}, {"filename": "/datos/media/animations/pass/sprint/nonbase/000_header_jump.anim", "start": 9253489, "end": 9259381}, {"filename": "/datos/media/animations/pass/sprint/nonbase/020_ballside.anim", "start": 9259381, "end": 9264431}, {"filename": "/datos/media/animations/pass/walk/000.anim", "start": 9264431, "end": 9269836}, {"filename": "/datos/media/animations/pass/walk/000_short.anim", "start": 9269836, "end": 9273456}, {"filename": "/datos/media/animations/pass/walk/045.anim", "start": 9273456, "end": 9278307}, {"filename": "/datos/media/animations/pass/walk/090.anim", "start": 9278307, "end": 9283947}, {"filename": "/datos/media/animations/pass/walk/090_short.anim", "start": 9283947, "end": 9287804}, {"filename": "/datos/media/animations/pass/walk/135.anim", "start": 9287804, "end": 9292130}, {"filename": "/datos/media/animations/pass/walk/lastditch/040_reach.anim", "start": 9292130, "end": 9294849}, {"filename": "/datos/media/animations/pass/walk/lastditch/040_side_reach.anim", "start": 9294849, "end": 9297753}, {"filename": "/datos/media/animations/pass/walk/lastditch/090_reach.anim", "start": 9297753, "end": 9301518}, {"filename": "/datos/media/animations/pass/walk/nonbase/000_kneeheight.anim", "start": 9301518, "end": 9304722}, {"filename": "/datos/media/animations/pass/walk/nonbase/D045_pass00_header_headheight.anim", "start": 9304722, "end": 9308822}, {"filename": "/datos/media/animations/pass/walk/nonbase/D045_pass90_header_headheight.anim", "start": 9308822, "end": 9313187}, {"filename": "/datos/media/animations/pass/walk/special/000_throw.anim", "start": 9313187, "end": 9317716}, {"filename": "/datos/media/animations/shot/dribble/090_zidane.anim", "start": 9317716, "end": 9322022}, {"filename": "/datos/media/animations/shot/dribble/angled/D135.anim", "start": 9322022, "end": 9326978}, {"filename": "/datos/media/animations/shot/idle/020.anim", "start": 9326978, "end": 9331976}, {"filename": "/datos/media/animations/shot/idle/090.anim", "start": 9331976, "end": 9336009}, {"filename": "/datos/media/animations/shot/idle/180_bicycle.anim", "start": 9336009, "end": 9340731}, {"filename": "/datos/media/animations/shot/sprint/000_headerdive.anim", "start": 9340731, "end": 9347946}, {"filename": "/datos/media/animations/shot/sprint/010_close.anim", "start": 9347946, "end": 9352379}, {"filename": "/datos/media/animations/shot/sprint/010_short_bit_longer.anim", "start": 9352379, "end": 9357372}, {"filename": "/datos/media/animations/shot/sprint/020_left.anim", "start": 9357372, "end": 9362104}, {"filename": "/datos/media/animations/shot/sprint/030.anim", "start": 9362104, "end": 9366655}, {"filename": "/datos/media/animations/shot/sprint/090_2step.anim", "start": 9366655, "end": 9371872}, {"filename": "/datos/media/animations/shot/walk/010_short.anim", "start": 9371872, "end": 9376347}, {"filename": "/datos/media/animations/shot/walk/010_short_bit_longer.anim", "start": 9376347, "end": 9381456}, {"filename": "/datos/media/animations/shot/walk/090_2step.anim", "start": 9381456, "end": 9386379}, {"filename": "/datos/media/animations/shot/walk/180_turn.anim", "start": 9386379, "end": 9391034}, {"filename": "/datos/media/animations/shot/walk/angled/D045_20_below.anim", "start": 9391034, "end": 9394836}, {"filename": "/datos/media/animations/shot/walk/angled/D045_20_header.anim", "start": 9394836, "end": 9399793}, {"filename": "/datos/media/animations/sliding/dribble/angled/D135_decel.anim", "start": 9399793, "end": 9404427}, {"filename": "/datos/media/animations/sliding/idle/000.anim", "start": 9404427, "end": 9407408}, {"filename": "/datos/media/animations/sliding/idle/090.anim", "start": 9407408, "end": 9410078}, {"filename": "/datos/media/animations/sliding/sprint/000.anim", "start": 9410078, "end": 9414466}, {"filename": "/datos/media/animations/sliding/sprint/000_ballside.anim", "start": 9414466, "end": 9421728}, {"filename": "/datos/media/animations/sliding/walk/000.anim", "start": 9421728, "end": 9425880}, {"filename": "/datos/media/animations/special/000_showcard.anim", "start": 9425880, "end": 9428978}, {"filename": "/datos/media/animations/straight.anim.util", "start": 9428978, "end": 9430240}, {"filename": "/datos/media/animations/templates/dribbleD000.anim", "start": 9430240, "end": 9432639}, {"filename": "/datos/media/animations/templates/dribbleD045.anim", "start": 9432639, "end": 9435023}, {"filename": "/datos/media/animations/templates/dribbleD045_left.anim", "start": 9435023, "end": 9437451}, {"filename": "/datos/media/animations/templates/dribbleD135.anim", "start": 9437451, "end": 9439994}, {"filename": "/datos/media/animations/templates/dribbleD135_left.anim", "start": 9439994, "end": 9442252}, {"filename": "/datos/media/animations/templates/idleD000.anim", "start": 9442252, "end": 9443523}, {"filename": "/datos/media/animations/templates/sprintD000.anim", "start": 9443523, "end": 9447313}, {"filename": "/datos/media/animations/templates/walkD000.anim", "start": 9447313, "end": 9450594}, {"filename": "/datos/media/animations/templates/walkD045.anim", "start": 9450594, "end": 9452977}, {"filename": "/datos/media/animations/templates/walkD045_left.anim", "start": 9452977, "end": 9455405}, {"filename": "/datos/media/animations/trap/idle/000_IB000.anim", "start": 9455405, "end": 9458948}, {"filename": "/datos/media/animations/trap/idle/090_IB000_accel_optional.anim", "start": 9458948, "end": 9461883}, {"filename": "/datos/media/animations/trap/idle/135_IB000.anim", "start": 9461883, "end": 9464677}, {"filename": "/datos/media/animations/trap/idle/135_IB000_accel_left_shallowangle.anim", "start": 9464677, "end": 9467684}, {"filename": "/datos/media/animations/trap/idle/135_IB000_accel_right.anim", "start": 9467684, "end": 9471652}, {"filename": "/datos/media/animations/trap/idle/highballs/000_chest.anim", "start": 9471652, "end": 9475174}, {"filename": "/datos/media/animations/trap/idle/highballs/000_chest_jump.anim", "start": 9475174, "end": 9480876}, {"filename": "/datos/media/animations/trap/idle/highballs/000_crotch.anim", "start": 9480876, "end": 9482947}, {"filename": "/datos/media/animations/trap/idle/highballs/000_knee.anim", "start": 9482947, "end": 9486620}, {"filename": "/datos/media/animations/trap/idle/highballs/020_chest_fromabove.anim", "start": 9486620, "end": 9490545}, {"filename": "/datos/media/animations/trap/idle/highballs/135_chest.anim", "start": 9490545, "end": 9493602}, {"filename": "/datos/media/animations/trap/sprint/000_D000_IB090_decel.anim", "start": 9493602, "end": 9497693}, {"filename": "/datos/media/animations/trap/sprint/highballs/000_chest.anim", "start": 9497693, "end": 9502565}, {"filename": "/datos/media/animations/trap/sprint/highballs/000_fromside_kneeheight.anim", "start": 9502565, "end": 9508505}, {"filename": "/datos/media/animations/trap/sprint/lastditch/000_decel_decel_decel_stretch.anim", "start": 9508505, "end": 9513662}, {"filename": "/datos/media/animations/trap/sprint/lastditch/000_decel_decel_stretch.anim", "start": 9513662, "end": 9516845}, {"filename": "/datos/media/animations/trap/walk/000_D000_IB000_decel_decel.anim", "start": 9516845, "end": 9521078}, {"filename": "/datos/media/animations/trap/walk/000_D000_IB000_short.anim", "start": 9521078, "end": 9523784}, {"filename": "/datos/media/animations/trap/walk/000_D000_IB090.anim", "start": 9523784, "end": 9528743}, {"filename": "/datos/media/animations/trap/walk/000_D000_IB090_decel_decel.anim", "start": 9528743, "end": 9534273}, {"filename": "/datos/media/animations/trap/walk/000_D045_IB090.anim", "start": 9534273, "end": 9538290}, {"filename": "/datos/media/animations/trap/walk/000_D045_IB090_decel_decel.anim", "start": 9538290, "end": 9543278}, {"filename": "/datos/media/animations/trap/walk/000_D045_IB135.anim", "start": 9543278, "end": 9548731}, {"filename": "/datos/media/animations/trap/walk/000_D135_IB135_decel_decel.anim", "start": 9548731, "end": 9553112}, {"filename": "/datos/media/animations/trap/walk/135_D000_IB000_decel_decel.anim", "start": 9553112, "end": 9557615}, {"filename": "/datos/media/animations/trap/walk/135_D045_IB090_decel_decel.anim", "start": 9557615, "end": 9563080}, {"filename": "/datos/media/animations/trap/walk/135_D045_IB135_decel_decel.anim", "start": 9563080, "end": 9568403}, {"filename": "/datos/media/animations/trap/walk/135_D135_IB135_decel_decel.anim", "start": 9568403, "end": 9572672}, {"filename": "/datos/media/animations/trap/walk/highballs/000_chest_ballfrombelow.anim", "start": 9572672, "end": 9577106}, {"filename": "/datos/media/animations/trap/walk/highballs/000_chest_jump_decel.anim", "start": 9577106, "end": 9582028}, {"filename": "/datos/media/animations/trap/walk/highballs/000_control_highball_decel.anim", "start": 9582028, "end": 9586980}, {"filename": "/datos/media/animations/trap/walk/highballs/000_knee.anim", "start": 9586980, "end": 9589908}, {"filename": "/datos/media/animations/trap/walk/highballs/135_chest.anim", "start": 9589908, "end": 9594344}, {"filename": "/datos/media/animations/trap/walk/highballs/D045_chest.anim", "start": 9594344, "end": 9598751}, {"filename": "/datos/media/animations/trap/walk/highballs/D045_to_D000_decel_chest.anim", "start": 9598751, "end": 9604333}, {"filename": "/datos/media/animations/trap/walk/highballs/D135_chest_jump_180.anim", "start": 9604333, "end": 9612546}, {"filename": "/datos/media/animations/trap/walk/highballs/D135_chest_jump_decel.anim", "start": 9612546, "end": 9620674}, {"filename": "/datos/media/animations/trap/walk/lastditch/000_D000_IB090_decel_decel_lastditch.anim", "start": 9620674, "end": 9624609}, {"filename": "/datos/media/animations/trap/walk/lastditch/000_D000_IB090_decel_short_lastditch.anim", "start": 9624609, "end": 9627524}, {"filename": "/datos/media/animations/trap/walk/lastditch/000_frombehind_decel.anim", "start": 9627524, "end": 9632432}, {"filename": "/datos/media/animations/trip/trip_t1/idle/000_protectback.anim", "start": 9632432, "end": 9634064}, {"filename": "/datos/media/animations/trip/trip_t1/idle/000_protectfront.anim", "start": 9634064, "end": 9636018}, {"filename": "/datos/media/animations/trip/trip_t1/idle/000_protectside.anim", "start": 9636018, "end": 9638606}, {"filename": "/datos/media/animations/trip/trip_t1/sprint/000_decel.anim", "start": 9638606, "end": 9642359}, {"filename": "/datos/media/animations/trip/trip_t1/sprint/000_sidebump.anim", "start": 9642359, "end": 9647354}, {"filename": "/datos/media/animations/trip/trip_t1/sprint/045_decel.anim", "start": 9647354, "end": 9653212}, {"filename": "/datos/media/animations/trip/trip_t1/walk/000_protectback.anim", "start": 9653212, "end": 9656399}, {"filename": "/datos/media/animations/trip/trip_t1/walk/000_protectfront.anim", "start": 9656399, "end": 9659796}, {"filename": "/datos/media/animations/trip/trip_t1/walk/028_D045_sidebump.anim", "start": 9659796, "end": 9663148}, {"filename": "/datos/media/animations/trip/trip_t2/dribble/000_accel.anim", "start": 9663148, "end": 9668451}, {"filename": "/datos/media/animations/trip/trip_t2/dribble/D135_000bump.anim", "start": 9668451, "end": 9673211}, {"filename": "/datos/media/animations/trip/trip_t2/dribble/D135_180bump.anim", "start": 9673211, "end": 9678125}, {"filename": "/datos/media/animations/trip/trip_t2/idle/000_000.anim", "start": 9678125, "end": 9682021}, {"filename": "/datos/media/animations/trip/trip_t2/idle/000_090.anim", "start": 9682021, "end": 9686029}, {"filename": "/datos/media/animations/trip/trip_t2/idle/000_180.anim", "start": 9686029, "end": 9689446}, {"filename": "/datos/media/animations/trip/trip_t2/sprint/side_behind.anim", "start": 9689446, "end": 9694545}, {"filename": "/datos/media/animations/trip/trip_t3/sprint/000.anim", "start": 9694545, "end": 9698425}, {"filename": "/datos/media/animations/trip/trip_t3/sprint/045.anim", "start": 9698425, "end": 9702771}, {"filename": "/datos/media/animations/trip/trip_t3/walk/000_000.anim", "start": 9702771, "end": 9707200}, {"filename": "/datos/media/blunted/gui2/black.bmp", "start": 9707200, "end": 9708362}, {"filename": "/datos/media/menu/backgrounds/megabackground01.bmp", "start": 9708362, "end": 9709524}, {"filename": "/datos/media/menu/league.bmp", "start": 9709524, "end": 9775114}, {"filename": "/datos/media/menu/main/loading01.bmp", "start": 9775114, "end": 15018048}, {"filename": "/datos/media/menu/radar/ball.bmp", "start": 15018048, "end": 15018442}, {"filename": "/datos/media/menu/radar/p1.bmp", "start": 15018442, "end": 15019604}, {"filename": "/datos/media/menu/radar/p2.bmp", "start": 15019604, "end": 15020766}, {"filename": "/datos/media/menu/radar/radar.bmp", "start": 15020766, "end": 15812904}, {"filename": "/datos/media/menu/scoreboard_bg.bmp", "start": 15812904, "end": 16075102}, {"filename": "/datos/media/objects/balls/ball.bmp", "start": 16075102, "end": 16271848}, {"filename": "/datos/media/objects/balls/generic.ase", "start": 16271848, "end": 16350115}, {"filename": "/datos/media/objects/balls/generic.object", "start": 16350115, "end": 16350297}, {"filename": "/datos/media/objects/lighting/generic.object", "start": 16350297, "end": 16350545}, {"filename": "/datos/media/objects/menu/background01.ase", "start": 16350545, "end": 16431945}, {"filename": "/datos/media/objects/officials/redcard.ase", "start": 16431945, "end": 16438781}, {"filename": "/datos/media/objects/officials/redcard.bmp", "start": 16438781, "end": 16439687}, {"filename": "/datos/media/objects/officials/yellowcard.ase", "start": 16439687, "end": 16446529}, {"filename": "/datos/media/objects/officials/yellowcard.bmp", "start": 16446529, "end": 16447435}, {"filename": "/datos/media/objects/players/fullbody.object", "start": 16447435, "end": 16447615}, {"filename": "/datos/media/objects/players/fullbody2.object", "start": 16447615, "end": 16447795}, {"filename": "/datos/media/objects/players/hairstyles/bald.ase", "start": 16447795, "end": 16453401}, {"filename": "/datos/media/objects/players/hairstyles/long01.ase", "start": 16453401, "end": 16496740}, {"filename": "/datos/media/objects/players/hairstyles/long02.ase", "start": 16496740, "end": 16540082}, {"filename": "/datos/media/objects/players/hairstyles/medium01.ase", "start": 16540082, "end": 16583482}, {"filename": "/datos/media/objects/players/hairstyles/medium02.ase", "start": 16583482, "end": 16626897}, {"filename": "/datos/media/objects/players/hairstyles/short01.ase", "start": 16626897, "end": 16670288}, {"filename": "/datos/media/objects/players/hairstyles/short02.ase", "start": 16670288, "end": 16713679}, {"filename": "/datos/media/objects/players/models/foot.ase", "start": 16713679, "end": 16767128}, {"filename": "/datos/media/objects/players/models/fullbody.ase", "start": 16767128, "end": 17144160}, {"filename": "/datos/media/objects/players/models/fullbody2.ase", "start": 17144160, "end": 17521192}, {"filename": "/datos/media/objects/players/models/head.ase", "start": 17521192, "end": 17688607}, {"filename": "/datos/media/objects/players/models/lowerarm.ase", "start": 17688607, "end": 17806739}, {"filename": "/datos/media/objects/players/models/lowerleg.ase", "start": 17806739, "end": 17974575}, {"filename": "/datos/media/objects/players/models/pelvis.ase", "start": 17974575, "end": 18170465}, {"filename": "/datos/media/objects/players/models/trunk.ase", "start": 18170465, "end": 18312167}, {"filename": "/datos/media/objects/players/models/upperarm.ase", "start": 18312167, "end": 18547198}, {"filename": "/datos/media/objects/players/models/upperleg.ase", "start": 18547198, "end": 18701910}, {"filename": "/datos/media/objects/players/player.object", "start": 18701910, "end": 18705022}, {"filename": "/datos/media/objects/players/textures/arm_normal.bmp", "start": 18705022, "end": 19753736}, {"filename": "/datos/media/objects/players/textures/goalie_kit.bmp", "start": 19753736, "end": 23948178}, {"filename": "/datos/media/objects/players/textures/hair/black.bmp", "start": 23948178, "end": 23952412}, {"filename": "/datos/media/objects/players/textures/hair/blonde.bmp", "start": 23952412, "end": 23956646}, {"filename": "/datos/media/objects/players/textures/hair/brown.bmp", "start": 23956646, "end": 23960880}, {"filename": "/datos/media/objects/players/textures/hair/darkblonde.bmp", "start": 23960880, "end": 23965114}, {"filename": "/datos/media/objects/players/textures/hair/red.bmp", "start": 23965114, "end": 23969348}, {"filename": "/datos/media/objects/players/textures/kit_UVWnormal.bmp", "start": 23969348, "end": 28163790}, {"filename": "/datos/media/objects/players/textures/kit_template.bmp", "start": 28163790, "end": 32358232}, {"filename": "/datos/media/objects/players/textures/knee_normal.bmp", "start": 32358232, "end": 32751586}, {"filename": "/datos/media/objects/players/textures/referee_kit.bmp", "start": 32751586, "end": 36946028}, {"filename": "/datos/media/objects/players/textures/shoe.bmp", "start": 36946028, "end": 37732598}, {"filename": "/datos/media/objects/players/textures/shoe_sole.bmp", "start": 37732598, "end": 37735808}, {"filename": "/datos/media/objects/players/textures/skin.bmp", "start": 37735808, "end": 37736714}, {"filename": "/datos/media/objects/players/textures/skin01.bmp", "start": 37736714, "end": 37737620}, {"filename": "/datos/media/objects/players/textures/skin02.bmp", "start": 37737620, "end": 37738782}, {"filename": "/datos/media/objects/players/textures/skin03.bmp", "start": 37738782, "end": 37739944}, {"filename": "/datos/media/objects/players/textures/skin04.bmp", "start": 37739944, "end": 37740850}, {"filename": "/datos/media/objects/stadiums/goals.ase", "start": 37740850, "end": 39345000}, {"filename": "/datos/media/objects/stadiums/goals.object", "start": 39345000, "end": 39345234}, {"filename": "/datos/media/objects/stadiums/test/abstractads.bmp", "start": 39345234, "end": 39394524}, {"filename": "/datos/media/objects/stadiums/test/floor01wall.bmp", "start": 39394524, "end": 39591270}, {"filename": "/datos/media/objects/stadiums/test/floor01wall_selfillum.bmp", "start": 39591270, "end": 39853552}, {"filename": "/datos/media/objects/stadiums/test/floor01wall_specular.bmp", "start": 39853552, "end": 40050298}, {"filename": "/datos/media/objects/stadiums/test/floor02wall.bmp", "start": 40050298, "end": 40443652}, {"filename": "/datos/media/objects/stadiums/test/floor02wall_specular.bmp", "start": 40443652, "end": 40837006}, {"filename": "/datos/media/objects/stadiums/test/hekje.bmp", "start": 40837006, "end": 41033752}, {"filename": "/datos/media/objects/stadiums/test/lightgrey.bmp", "start": 41033752, "end": 41034658}, {"filename": "/datos/media/objects/stadiums/test/pitch.ase", "start": 41034658, "end": 41093490}, {"filename": "/datos/media/objects/stadiums/test/pitchonly.object", "start": 41093490, "end": 41093760}, {"filename": "/datos/media/objects/stadiums/test/test.ase", "start": 41093760, "end": 46876524}, {"filename": "/datos/media/objects/stadiums/test/test.object", "start": 46876524, "end": 46877283}, {"filename": "/datos/media/objects/stadiums/white.bmp", "start": 46877283, "end": 46878189}, {"filename": "/datos/media/shaders/ambient.frag", "start": 46878189, "end": 46885772}, {"filename": "/datos/media/shaders/ambient.vert", "start": 46885772, "end": 46886096}, {"filename": "/datos/media/shaders/lighting.frag", "start": 46886096, "end": 46892151}, {"filename": "/datos/media/shaders/lighting.vert", "start": 46892151, "end": 46892546}, {"filename": "/datos/media/shaders/noise.bmp", "start": 46892546, "end": 46892732}, {"filename": "/datos/media/shaders/noise_colorful.bmp", "start": 46892732, "end": 46905158}, {"filename": "/datos/media/shaders/overlay.frag", "start": 46905158, "end": 46905929}, {"filename": "/datos/media/shaders/overlay.vert", "start": 46905929, "end": 46906197}, {"filename": "/datos/media/shaders/postprocess.frag", "start": 46906197, "end": 46911515}, {"filename": "/datos/media/shaders/postprocess.vert", "start": 46911515, "end": 46911751}, {"filename": "/datos/media/shaders/simple.frag", "start": 46911751, "end": 46914298}, {"filename": "/datos/media/shaders/simple.vert", "start": 46914298, "end": 46915764}, {"filename": "/datos/media/shaders/zphase.frag", "start": 46915764, "end": 46916533}, {"filename": "/datos/media/shaders/zphase.vert", "start": 46916533, "end": 46916776}, {"filename": "/datos/media/textures/adboards/ad_fut27_00.bmp", "start": 46916776, "end": 47113438}, {"filename": "/datos/media/textures/adboards/ad_fut27_01.bmp", "start": 47113438, "end": 47310100}, {"filename": "/datos/media/textures/adboards/ad_fut27_02.bmp", "start": 47310100, "end": 47506762}, {"filename": "/datos/media/textures/adboards/ad_fut27_03.bmp", "start": 47506762, "end": 47703424}, {"filename": "/datos/media/textures/adboards/ad_fut27_04.bmp", "start": 47703424, "end": 47900086}, {"filename": "/datos/media/textures/almost_black.bmp", "start": 47900086, "end": 47900992}, {"filename": "/datos/media/textures/almost_white.bmp", "start": 47900992, "end": 47901898}, {"filename": "/datos/media/textures/black.bmp", "start": 47901898, "end": 47902804}, {"filename": "/datos/media/textures/concrete/concrete.wall01_normal.bmp", "start": 47902804, "end": 48689374}, {"filename": "/datos/media/textures/concrete/concrete.wall01_specular.bmp", "start": 48689374, "end": 49475944}, {"filename": "/datos/media/textures/concrete/concrete.wall01a.bmp", "start": 49475944, "end": 50262514}, {"filename": "/datos/media/textures/orange.bmp", "start": 50262514, "end": 50262844}, {"filename": "/datos/media/textures/pitch/overlay.bmp", "start": 50262844, "end": 83817414}, {"filename": "/datos/media/textures/pitch/pitch_01.bmp", "start": 83817414, "end": 83818576}, {"filename": "/datos/media/textures/pitch/pitch_02.bmp", "start": 83818576, "end": 83819738}, {"filename": "/datos/media/textures/pitch/pitch_03.bmp", "start": 83819738, "end": 83820900}, {"filename": "/datos/media/textures/pitch/pitch_04.bmp", "start": 83820900, "end": 83822062}, {"filename": "/datos/media/textures/pitch/pitch_normal_01.bmp", "start": 83822062, "end": 83823224}, {"filename": "/datos/media/textures/pitch/pitch_normal_02.bmp", "start": 83823224, "end": 83824386}, {"filename": "/datos/media/textures/pitch/pitch_normal_03.bmp", "start": 83824386, "end": 83825548}, {"filename": "/datos/media/textures/pitch/pitch_normal_04.bmp", "start": 83825548, "end": 83826710}, {"filename": "/datos/media/textures/pitch/pitch_specular_01.bmp", "start": 83826710, "end": 83827872}, {"filename": "/datos/media/textures/pitch/pitch_specular_02.bmp", "start": 83827872, "end": 83829034}, {"filename": "/datos/media/textures/pitch/pitch_specular_03.bmp", "start": 83829034, "end": 83830196}, {"filename": "/datos/media/textures/pitch/pitch_specular_04.bmp", "start": 83830196, "end": 83831358}, {"filename": "/datos/media/textures/pitch/seamlessgrass08.bmp", "start": 83831358, "end": 88151496}, {"filename": "/datos/media/textures/stadium/ad_placeholder.bmp", "start": 88151496, "end": 88151826}, {"filename": "/datos/media/textures/stadium/crowd01.bmp", "start": 88151826, "end": 88217500}, {"filename": "/datos/media/textures/stadium/crowd01_normal.bmp", "start": 88217500, "end": 88283174}, {"filename": "/datos/media/textures/stadium/goalnetting.bmp", "start": 88283174, "end": 88287408}, {"filename": "/datos/media/textures/stadium/greenish_floor.bmp", "start": 88287408, "end": 88484154}, {"filename": "/datos/media/textures/white.bmp", "start": 88484154, "end": 88485060}], "remote_package_size": 88485060, "package_uuid": "sha256-490e0a41a919804a770d68c52d0a5167850e2045dbb3de292f49e1fc6596f733"});

  })();
