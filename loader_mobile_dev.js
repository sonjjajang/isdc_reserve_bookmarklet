(function () {
  /* 운영용 loader_mobile.js와 동일한 로더이되, window.__TNM_DEV__ 플래그를
     combined_mobile.js를 실행하기 직전에 세팅한다 - 성남(res.isdc.co.kr)
     기능이 아직 미완성이라 운영 빌드에서는 막아뒀는데, 이 플래그가 있으면
     그 게이트를 통과해 계속 개발/테스트할 수 있다. 양벌돔 쪽은 플래그와
     무관하게 항상 그대로 동작한다. */
  window.__TNM_DEV__ = true;
  /* api.github.com의 commits/main 응답도 최대 60초 캐싱됨(실측 확인,
     gjcs_reserve_bookmarklet 세션 참고) - fetch의 cache:'no-store'는 서버/
     중간 프록시 캐시는 못 막으므로 타임스탬프 쿼리로 우회한다. */
  var repo = 'sonjjajang/isdc_reserve_bookmarklet';
  var file = 'combined_mobile.js';
  fetch('https://api.github.com/repos/' + repo + '/commits/main?_=' + Date.now(), { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('커밋 조회 실패 HTTP ' + r.status);
      return r.json();
    })
    .then(function (commit) {
      var sha = commit.sha;
      return fetch('https://raw.githubusercontent.com/' + repo + '/' + sha + '/' + file, { cache: 'no-store' });
    })
    .then(function (r) {
      if (!r.ok) throw new Error('소스 조회 실패 HTTP ' + r.status);
      return r.text();
    })
    .then(function (code) {
      /* 운영용 loader_mobile.js와 동일한 이유(Trusted Types CSP가 eval을
         막음) - <script> 엘리먼트 text 주입으로 우회. */
      var s = document.createElement('script');
      s.text = code;
      (document.head || document.documentElement).appendChild(s);
      s.parentNode && s.parentNode.removeChild(s);
    })
    .catch(function (e) {
      alert('[DEV] 북마크릿 로드 실패: ' + e.message + '\n\n인터넷 연결을 확인하거나 잠시 후 다시 시도해주세요.');
    });
})();
