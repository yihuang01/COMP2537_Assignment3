// GLOBAL VARIABLES
let firstCard = null;
let secondCard = null;
let lockBoard = false;

let totalPairs = 0;
let matchedPairs = 0;
let clickCount = 0;

let timerInterval = null;
let timeLeft = 0;

let powerUsed = false;

// SHUFFLE
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// FETCH RANDOM POKEMON
async function getRandomPokemon(count) {
  let maxID = 1025;
  let ids = new Set();

  while (ids.size < count) {
    ids.add(Math.floor(Math.random() * maxID) + 1);
  }

  let pokemonList = [];

  for (let id of ids) {
    let res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    let data = await res.json();
    pokemonList.push({
      name: data.name,
      img: data.sprites.other["official-artwork"].front_default,
    });
  }

  return pokemonList;
}

// START GAME
async function startGame() {
  $("#game_grid").empty();
  resetStats();
  powerUsed = false;
  lockBoard = false;
  firstCard = null;
  secondCard = null;
  clearInterval(timerInterval);

  let difficulty = $("input[name='difficulty']:checked").val();

  let cardCount;
  if (difficulty === "easy") {
    cardCount = 6;
  } else if (difficulty === "medium") {
    cardCount = 12;
  } else {
    cardCount = 18;
  }

  totalPairs = cardCount / 2;
  $("#total-pairs").text(totalPairs);
  $("#pairs-left").text(totalPairs);

  if (difficulty === "easy") {
    timeLeft = 30;
  } else if (difficulty === "medium") {
    timeLeft = 45;
  } else {
    timeLeft = 60;
  }

  startTimer();

  let pokemon = await getRandomPokemon(totalPairs);

  let cards = [];
  pokemon.forEach((p, index) => {
    cards.push({ id: index + "-a", img: p.img });
    cards.push({ id: index + "-b", img: p.img });
  });

  shuffle(cards);

  $("#game_grid").removeClass().addClass(difficulty);

  cards.forEach((card) => {
    $("#game_grid").append(`
      <div class="card" data-id="${card.id}" data-img="${card.img}">
        <img class="front_face" src="${card.img}">
        <img class="back_face" src="back.webp">
      </div>
    `);
  });

  attachCard();
}

// CARD CLICK LOGIC
function attachCard() {
  $(".card").on("click", function () {
    if (lockBoard) return;
    if ($(this).hasClass("flip")) return;

    $(this).addClass("flip");
    clickCount++;
    $("#clicks").text(clickCount);

    if (!firstCard) {
      firstCard = $(this);
      return;
    }

    secondCard = $(this);
    checkMatch();
  });
}

function checkMatch() {
  let img1 = firstCard.data("img");
  let img2 = secondCard.data("img");

  if (img1 === img2) {
    matchedPairs++;
    $("#matched").text(matchedPairs);
    $("#pairs-left").text(totalPairs - matchedPairs);

    firstCard.off("click");
    secondCard.off("click");

    resetTurn();

    if (matchedPairs === totalPairs) {
      endGame(true);
    }
  } else {
    lockBoard = true;
    setTimeout(() => {
      firstCard.removeClass("flip");
      secondCard.removeClass("flip");
      resetTurn();
    }, 1000);
  }
}

// RESET TURN
function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

// TIMER
function startTimer() {
  clearInterval(timerInterval);
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      endGame(false);
    }
  }, 1000);
}

// UPDATE TIMER
function updateTimerDisplay() {
  let minutes = Math.floor(timeLeft / 60);
  let seconds = timeLeft % 60;
  $("#timer").text(
    String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0"),
  );
}

// END GAME
function endGame(win) {
  lockBoard = true;
  clearInterval(timerInterval);

  if (win) {
    alert("🎉 You matched all Pokémon! You win!");
  } else {
    alert("⏳ Time’s up! Game over!");
  }

  $(".card").off("click");
}

// RESET STATS
function resetStats() {
  clickCount = 0;
  matchedPairs = 0;

  $("#clicks").text(0);
  $("#matched").text(0);
  $("#pairs-left").text(0);
  $("#total-pairs").text(0);
  $("#timer").text("00:00");
}

// POWER-UP (AUTO MATCH ONE PAIR)
function usePowerUp() {
  if (powerUsed) {
    alert("Power-up already used!");
    return;
  }

  powerUsed = true;

  let unmatched = $(".card").not(".flip");

  if (unmatched.length < 2) return;

  let groups = {};
  unmatched.each(function () {
    let img = $(this).data("img");
    if (!groups[img]) groups[img] = [];
    groups[img].push($(this));
  });

  let pair = null;

  for (let img in groups) {
    if (groups[img].length >= 2) {
      pair = groups[img];
      break;
    }
  }

  if (!pair) return;

  pair[0].addClass("flip").off("click");
  pair[1].addClass("flip").off("click");

  matchedPairs++;
  $("#matched").text(matchedPairs);
  $("#pairs-left").text(totalPairs - matchedPairs);

  if (matchedPairs === totalPairs) {
    endGame(true);
  }
}

// THEME TOGGLE
function toggleTheme() {
  $("body").toggleClass("night-theme");
}

// SETUP
function setup() {
  $("#start").on("click", startGame);
  $("#reset").on("click", () => location.reload());
  $("#power-up").on("click", usePowerUp);
  $("#theme").on("click", toggleTheme);
}

$(document).ready(setup);
