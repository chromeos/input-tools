// Copyright 2019 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

import {render, css, html, LitElement} from 'https://esm.sh/lit?module';
import {repeat} from 'https://esm.sh/lit/directives/repeat?module';

const events = [];

function handleEvent(e) {
  e.preventDefault();
  if (events[0] &&
      events[0].type == e.type &&
      events[0].pointerType == e.pointerType) {
    events[0].count += e.getCoalescedEvents().length || 1;
  } else {
    events.unshift({
      offset: events[0] ? performance.now() - events[0].end : 0,
      timeStamp: e.timeStamp,
      count: e.getCoalescedEvents().length || 1,
      pointerid: e.pointerid,
      type: e.type,
      pointerType: e.pointerType,
      end: performance.now(),
    });
  }
  update();
}


let scheduled = false;
function update() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      render(html`${
             events.map(event => html`
                 <div class=${event.pointerType + event.type}>
                   ${event.pointerType} ${event.type}
                 </div>
                 <div class=count>×${event.count}</div>
                 <div class=offset>+${Math.round(event.offset)}ms</div>
                 <div class=time>${Math.round(event.timeStamp)}</div>
               `)
             }
      `, document.body);
    });
  }
}

render(html`
  <style>
    body {
      display: grid;
      grid-template-columns: repeat(4, auto);
      touch-action: none;
      width: 100vw;
      height: 100vh;
      overflow: hidden;
    }
    .touchpointerdown, .touchpointermove {
      background: yellow;

    }
    .touchpointerup {
      background: red;
      color: white;
    }
    .penpointerdown, .penpointermove {
      background: blue;
    }
    .penpointerup {
      background: orange;
      color: black;
    }
    div {
      padding-right: 5px;
    }
  </style>`, document.head)

window.onpointerdown = handleEvent;
window.onpointerup = handleEvent;
window.onpointermove = handleEvent;
window.onpointercancel = handleEvent;
window.oncontextmenu = e => e.preventDefault();
update();
