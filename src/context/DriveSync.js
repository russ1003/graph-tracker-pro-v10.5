// inside DataProvider (extend the returned value)
import { createBackupBlob } from "../utils/DriveSync"; // or reuse earlier createBackupBlob
// ...
const exportLocalBackup = async () => {
  const db = { settings: state.settings, logs: state.logs };
  const blob = await createBackupBlob(db);
  const fileName = `gtp_backup_${Date.now()}.json`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = fileName; a.click();
  URL.revokeObjectURL(url);
};

return (
  <DataContext.Provider
    value={{
      state,
      dispatch,
      saveSettings,
      saveLog,
      updateLog,
      exportLocalBackup, // new function
    }}
  >
    {children}
  </DataContext.Provider>
);
