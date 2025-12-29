const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '../src');

function checkAndRename(dir) {
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const itemPath = path.join(dir, item);
    const isDirectory = fs.lstatSync(itemPath).isDirectory();
    const newItemName = item.replace(/_/g, '-');
    const newItemPath = path.join(dir, newItemName);

    console.log(`Checking "${itemPath}"`);

    if (item.includes('_')) {
      console.error(
        `${itemPath} contains underscores (_), it should be replaced with dashes (-).`,
      );
      try {
        console.log(`Try renamed "${itemPath}" to "${newItemPath}"`);
        fs.renameSync(itemPath, newItemPath);
        renameMap.set(item, newItemName);
      } catch (error) {
        if (error.code === 'EPERM') {
          console.error(
            `Error: Permission denied to rename "${itemPath}" to "${newItemPath}". Try running with administrator privileges.`,
          );
          console.error('or try to manually rename the folder and files.');
        }
        process.exit(1);
      }
    }

    if (isDirectory) {
      checkAndRename(newItemPath);
    }
  }
}

checkAndRename(rootDir);
console.log('All folder and file names have been validated and updated.');
