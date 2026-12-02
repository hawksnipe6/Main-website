/* Makes casual copying of the site's pictures harder: no right-click menu or dragging on
   images and video, no press-and-hold save on phones, no selecting them, and none of them
   when a page is printed. Text and links keep their normal menus.

   This only stops the easy routes. A browser has to receive a picture to show it, so nothing in a
   web page can stop a screenshot or the browser's own developer tools. */
(function () {
  var MEDIA = 'IMG,VIDEO,CANVAS,PICTURE'

  var style = document.createElement('style')
  style.textContent =
    'img,video,canvas,picture{-webkit-user-drag:none;user-drag:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}' +
    '@media print{img,video,canvas,picture{display:none!important}}'
  document.head.appendChild(style)

  // A picture, or an element that draws one as its background.
  function isPicture(el) {
    if (!el || el.nodeType !== 1) return false
    if (el.matches(MEDIA)) return true
    var bg = window.getComputedStyle(el).backgroundImage
    return bg !== 'none' && bg.indexOf('url(') !== -1
  }

  // Is there a picture at the point that was pressed, even under a link, a caption or a frame?
  function pictureAt(e) {
    var x = e.clientX
    var y = e.clientY
    var els = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [e.target]
    for (var i = 0; i < els.length; i++) if (isPicture(els[i])) return true

    // Pictures that ignore the pointer (so a gallery can be dragged) are not in that list.
    var pics = document.querySelectorAll(MEDIA)
    for (var j = 0; j < pics.length; j++) {
      if (window.getComputedStyle(pics[j]).pointerEvents !== 'none') continue
      var r = pics[j].getBoundingClientRect()
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return true
    }
    return false
  }

  document.addEventListener(
    'contextmenu',
    function (e) {
      if (pictureAt(e)) e.preventDefault()
    },
    true
  )

  document.addEventListener(
    'dragstart',
    function (e) {
      if (e.target && e.target.nodeType === 1 && (e.target.matches(MEDIA) || e.target.querySelector(MEDIA))) e.preventDefault()
    },
    true
  )
})()
