/* CLOVEN AI navigation compatibility layer.
   The workspace's main ES module owns all button actions. This file intentionally
   does not intercept clicks or stop propagation; doing so prevented the main
   handlers for chat modes and learning-centre controls from running. */
(function(){
 'use strict';
 document.documentElement.dataset.clovenNavigation='native-handlers';
})();