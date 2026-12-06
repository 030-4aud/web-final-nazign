/* 페이지: 플러스원(pages/내아이디/index.html)   만든 사람: 이름(GitHub 아이디)
   맡은 기능: 플러스원 페이지(쓰는 API: OpenWeatherMap, Open_weather_map_KEY)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 없음 / 있으면 내 사이트 README.md의 생성형 AI 사용 내역에 */

// app.js : 키가 필요한 API를 불러와 결과 칸에 넣기(한글 도시 검색 지원)
async function loadPlusOne(city = "대전") {
  const result = document.getElementById("result");
  const key = getKey("Open_weather_map_KEY");
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 Open_weather_map_KEY가 없습니다");
    return;
  }

  const queryCity = city.trim() || "대전";
  setState(result, "loading", "불러오는 중입니다.");

  try {
    // 한글/영문 도시명을 좌표(lat, lon)로 변환 (OpenWeatherMap Geocoding API)
    const geoUrl =
      "https://api.openweathermap.org/geo/1.0/direct?q=" +
      encodeURIComponent(queryCity) +
      "&limit=1&appid=" +
      key;

    const geoList = await fetchJSON(geoUrl);
    if (!geoList || geoList.length === 0) {
      setState(result, "empty", "찾은 도시가 없습니다.");
      return;
    }

    const place = geoList[0];
    // 한국어 지명(local_names.ko)이 있으면 우선 표시하고, 없으면 기본 이름 사용
    const displayCity =
      (place.local_names && place.local_names.ko) ? place.local_names.ko : place.name;

    // 2단계: 얻은 위도(lat), 경도(lon)로 현재 날씨 조회
    const weatherUrl =
      "https://api.openweathermap.org/data/2.5/weather?lat=" +
      encodeURIComponent(place.lat) +
      "&lon=" +
      encodeURIComponent(place.lon) +
      "&appid=" +
      key +
      "&lang=" +
      encodeURIComponent("kr") +
      "&units=metric";

    const data = await fetchJSON(weatherUrl);
    const items = data.weather;
    if (!items || items.length === 0) {
      setState(result, "empty", "찾은 결과가 없습니다.");
      return;
    }

    setState(result, "done", "");
    result.innerHTML =
      "<ul>" +
      `<li>도시: ${escapeHTML(displayCity)}</li>` +
      items.map((s) => `<li>${escapeHTML(s.description)}</li>`).join("") +
      `<li>현재 기온: ${escapeHTML(String(data.main.temp))}°C</li>` + // String()로 바꿔야 escapeHTML이 오류가 나지 않는다 함
      `<li>체감 기온: ${escapeHTML(String(data.main.feels_like))}°C</li>` +
      `<li>풍속: ${escapeHTML(String(data.wind.speed))} m/s</li>` +
      "</ul>";
  } catch (err) {
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

loadPlusOne();

// ===== 이벤트 =====
document.getElementById("q").addEventListener("keydown", (e) => {
  if (e.key != "Enter") return;
  const keyword = e.target.value.trim();
  if (keyword === "") {
    loadPlusOne("대전");
  } else {
    loadPlusOne(keyword);
  }
});
