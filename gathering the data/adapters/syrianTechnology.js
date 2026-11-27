const axios = require('axios');
const { JSDOM } = require("jsdom");
const {saveJson} = require('../utils/savers.js');
const {extractBrand, extractModel} = require('../utils/transformhelper.js');

//TODO: The code need refactoring for extractCPU & extractGPU functions.
function extractCPU(item){
    if (item.name.trim().toLowerCase().includes("apple"))
      return item.specs['المعالج CPU'].split('\n')[1];
    else
      return item.specs['المعالج CPU'].split('\n')[0];
  }


  function extractGPU(object) {
    const text = object.specs['كرت الشاشة VGA'] ||
                 object.specs['كرت الشاشة'] || '';
  
    const gpuRegex = /(NVIDIA|AMD|Intel|Apple)[^\r\n]*/gi;
    const matches = text.match(gpuRegex);
  
    if (!matches) return null;
  
    if (matches.length === 2) {
      return matches[1].trim();
    }
  
    return matches[0].trim();
  }


async function fetchData(){
const htmlPage = await axios.get('https://syria-technology.com/laptops');
const laptopLinks = getLaptopsLinks(htmlPage.data)

const laptops = await getLaptopsData(laptopLinks)
console.log(laptops);
return laptops;
}

function getLaptopsLinks(htmlPage) {
    try{
        const dom = new JSDOM(htmlPage);
        const htmlReady = dom.window.document; 
        const cards = htmlReady.querySelectorAll('.product-card'); // get the laptops cards
        let links = [];
        cards.forEach(e =>{
            const link = e.children[1]?.children[0]?.childNodes[1]?.attributes[0]?.value
            if(link)
                links.push(link);
        });
        return links;
    }catch(err){
        console.error('An Error had been ocurred while getting laptop Links from Syrian Technology', err.message);
        return [];
    }
};

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function getLaptopsData(laptopLinks) {
    try {
        let fullData = [];
        let i = 0;

        for (const laptop of laptopLinks) {

            if (i > 0 && i % 10 === 0) {
                console.log("Before sleeping...");
                await sleep(500);
                console.log(`Starting batch ${i / 10 + 1}`);
            }

            const data = await axios.get(laptop);

            const dom = new JSDOM(data.data);
            const document = dom.window.document;

            const name = document
                .querySelector('.pd-detail__name')
                ?.innerHTML
                ?.trim();

            const price = document
                .querySelector('.product-o__price')
                ?.children[1]
                ?.textContent
                ?.trim()
                .replace('$', '');

            const rows = document.querySelectorAll('.custom-table tr');

            const specs = {};

            rows.forEach(row => {
                const key = row.cells[0]?.textContent?.trim();
                const value = row.cells[1]?.textContent?.trim();

                if (key && value) {
                    specs[key] = value;
                }
            });

            fullData.push({
                name,
                price,
                specs
            });

            i++;
        }

        return fullData;

    } catch (error) {
        console.error(
            'Error happened while fetching data of laptops from Syrian Technology:',
            error.message
        );

        return [];
    }
}


function transform(item){
    return{
        brand:extractBrand(item.name) ,
        model:extractModel(item.name) , 
        cpu: extractCPU(item), 
        ram: item.specs["الذاكرة العشوائية RAM"],
        hard: item.specs["الهارد"],
        gpu: extractGPU(item),
        new: item.specs["الفئة والكفالة"].includes("جديد"), 
        price: parseFloat(item.price.replace(',', '')) || null,
        source: "syrianTechnology"
    };
}


module.exports = {fetchData, transform};