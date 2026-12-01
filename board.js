  /* 페이지: 보드(index.html)   만든 사람: 이름(GitHub 아이디)
    맡은 기능: 필수 1 실시간 목록, 2 요청을 바꾸는 검색, 3 정렬 2가지, 5 찜과 찜 모두 지우기
    수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
    생성형 AI 사용 기록: 없음 / 있으면 README.md의 생성형 AI 사용 내역에 */

  // ===== 데이터와 찜(#3 코드에서 바꿀 곳 1, 2) =====
  // 바꿀 곳 1: data.js의 movies 대신 빈 배열로 시작(TMDB 응답으로 다시 채우므로 let)
  let movies = [];
  // 바꿀 곳 2: "liked 대신 common.js의 loadLiked, saveLiked(키 final-liked)
  const liked = loadLiked();

  const board = document.getElementById("board");
  // board.js : 상영 중 목록 불러오기(기본형)
  async function loadNowPlaying() {
    setState(board, "loading", "영화 목록을 불러오는 중입니다.");
    try {
      const data = await fetchJSON(tmdbUrl("movie/now_playing", { region: "KR" }));
      setState(board, "done", "");
      // 바꿀 곳 1: 받은 영화를 #3 모양으로 바꿔 movies에 넣고 다시 그림
      movies = data.results.map(toMovie);   // 0건이면 #3의 빈 결과 문구
      refresh();
    } catch (err) {
      setState(board, "error", "목록을 불러오지 못했습니다(" + err.message + ")");
    }
  }
  loadNowPlaying();

  async function loadSearch(keyword) {
    const board = document.getElementById("board");
    setState(board, "loading", "검색 결과를 불러오는 중입니다.");
    try {
      const data = await fetchJSON(tmdbUrl("search/movie", { query: keyword }));
      setState(board, "done", "");
      movies = data.results.map(toMovie);
      refresh();
    } catch (err) {
      setState(board, "error", "검색 결과를 불러오지 못했습니다(" + err.message + ")");
    }
  }

  // renderCards : 영화 배열 ⇒ 보드에 간단한 카드를 그림(반환값 없음). #3의 renderCards로 바꿀 자리입니다
  function renderCards(list) {
    const board = document.querySelector(".board");
    board.innerHTML = "";
    for (const m of list) {
      const card = document.createElement("article");
      card.className = "card";
      if (m.rating >= 8) { card.classList.add("hot"); }
      card.setAttribute("data-type", m.type);
      card.setAttribute("data-id", m.id); // 바꿀 곳 3: data-title 대신
      let poster = `<img class="poster" src="${posterUrl(m.poster, "w342")}" alt="${escapeHTML(m.title)} 포스터">`;
      if (m.poster === null) {
        card.classList.add("no-poster");
        poster = `<div class="poster-fallback">${escapeHTML(m.title[0])}</div>`;
      }
      let heart = "like";
      if (liked.includes(m.id)) {
        heart = "like liked";
      }
      // 평점 0(평가가 아직 없음)은 숫자 대신 "평점 없음"(스타터 카드의 규칙)
      let rating = "평점 없음";
      if (m.rating > 0) {
        rating = m.rating.toFixed(1);
      }
      card.innerHTML = `
  ${poster}
  <span class="badge">${rating}</span>
  <div class="info">
      <h3>${escapeHTML(m.title)}</h3>
      <p class="year">${m.year || "개봉일 미정"}</p>
      <button class = "${heart}" type="button">♥</button>
      </div>`;
      board.appendChild(card);
    }
    document.getElementById("count").textContent = list.length + "편";
    document.getElementById("likeCount").textContent = liked.length;
    if (list.length === 0) {
      setState(board, "empty", "조건에 맞는 영화가 없습니다.");
    }
  }

  // sortBy : 영화 배열, 키 이름, 내림차순 여부 ⇒ 정렬한 새 배열(원본은 그대로)
  function sortBy(list, key, desc) {
    const copy = [...list];
    copy.sort((a, b) => {
      const sign = desc ? -1 : 1;
      if (typeof a[key] === "string") return a[key].localeCompare(b[key]) * sign;
      return (a[key] - b[key]) * sign;
    });

    return copy;
  }

  // getview : 없음 -> 검색어로 거른 뒤 선택 상자 기준으로 정렬한 새 배열
  function getView() {
    const key = document.getElementById("sort").value;
    return sortBy(movies, key, key !== "title");
  }

  // refresh : 없음 -> 지금 조건으로 다시 그리기(반환값 없음)
  function refresh() {
    renderCards(getView());
  }

  // ===== 이벤트 : 렌더 함수 밖, 맨 아래 한 곳에서 한 번씩 =====
  document.getElementById("sort").addEventListener("change", refresh);

  // 검색창 Enter(필수 2) : 검색어로 다시 부르기(비우면 상영 중 목록)
  document.getElementById("q").addEventListener("keydown", (e) =>{
    if (e.key != "Enter") return;
    const keyword = e.target.value.trim();
    if (keyword === ""){
      loadNowPlaying();
    } else {
      loadSearch(keyword);
    }
  });

  // 보드 하나에만 등록 : ♥이면 찜 토글, 아니면 상세로(이벤트 위임)
  document.querySelector(".board").addEventListener("click", (e) => {
      const card = e.target.closest(".card");
      if (!card) return;
      const id = Number(card.getAttribute("data-id"));
      if (e.target.closest(".like")) {
          const i = liked.indexOf(id);
          if (i === -1) {
              liked.push(id);
          } else {
              liked.splice(i, 1);
          }
          saveLiked(liked);
          refresh();
          return;
        }
        location.href = "detail.html?id=" + id;
    });

  // 찜 모두 지우기(필수 5) : 찜 배열을 비우고 저장한 뒤 다시 그리기
  document.getElementById("clearLiked").addEventListener("click", () => {
    liked.splice(0, liked.length);
    saveLiked(liked);
    refresh();
  });