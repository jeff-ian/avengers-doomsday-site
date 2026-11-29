 import { getMenuLinks } from "./doom.js";
 import { getMenu } from "./doom.js";
 import { exptContentsBtn } from "./doom.js";
 import { exptCloseButton } from "./doom.js";


 const menu = getMenu();
 const contentsButton = exptContentsBtn();
 const closeButton = exptCloseButton();
 

 const list1 = document.querySelector('.list-1');
 const list2 = document.querySelector('.list-2');
 const list3 = document.querySelector('.list-3');


 contentsButton.addEventListener('click',() => {
  menu.classList.add('visible');
 })

  closeButton.addEventListener('click',() => {
  menu.classList.remove('visible');
 })


const menuPrimerButton = document.querySelector('.menu-primer-btn');
const menuMemoriamButton = document.querySelector('.menu-memoriam-btn');
const menuTheatersButton = document.querySelector('.menu-theaters-btn');
const menuCreatorButton = document.querySelector('.menu-creator-btn');
const menuPlayButton = document.querySelector ('.menu-play-btn')


const lists = document.querySelectorAll ('.list');

const menuPairs = [
  { button: menuPrimerButton, list: list1 },
  { button: menuMemoriamButton, list: list2 },
  { button: menuTheatersButton, list: list3 },
 
];

menuPairs.forEach(({ button, list }) => {
  button.addEventListener('click', () => {
    lists.forEach((otherList) => {
      if (otherList !== list) {
        otherList.classList.remove('visible');
      }
    });
    list.classList.toggle('visible');
  });
});


 getMenuLinks().forEach ((link) => {
  link.addEventListener('click', () => {
    console.log('click')
    menu.classList.remove('visible');
  })
})

// console.log(getMenuLinks())



 
