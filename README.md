# HERBARIUM THEODOLITE

A lightweight browser game project built with HTML5, CSS3, vanilla JavaScript, and the HTML Canvas 2D API.

## Run

Open `index.html` in a modern web browser. No build step or package installation is required.

Levels 1 through 5 are playable. Complete each level to unlock the next. Level 1 teaches straight, opposite-charge rail alignment. Level 2 adds moving spore drift and temporary rail contamination. Level 3 adds eight charged nodes, three suspended chasms, five spore lanes, and a tighter 1.5-degree alignment tolerance. Level 4 adds ten charged nodes, five required rails, three contamination zones with faster spores, and a 1-degree alignment tolerance. The final level has twelve nodes, six required rails, four suspended chasms, four fast spore zones, and a 0.75-degree alignment tolerance. Use the contamination HUD meter to track temporarily disabled rails; a clear path for 0.9 seconds restores them. Level 1 has no spore effects.

The HUD shows the current level score (100 points per confirmed rail), elapsed level time in minutes and seconds, and a progress bar for the level's required rails. Restarting a level resets its score and timer.

Use Pause to freeze the game clock, spores, and movement; Resume continues the current attempt. Restart level clears progress and restarts the currently selected level.

Completing each level unlocks the next one in order. The highest unlocked level is saved in this browser, so unlocked levels remain available after reopening the game.
