const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));

async function getNewsFromRSS(category, count) {
    try {
        const rssUrl = `https://www.vedomosti.ru/rss/rubric/${category}`;
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
        
        const response = await axios.get(apiUrl);
        
        if (response.data.status === 'ok') {
            const limitedItems = response.data.items.slice(0, count);
            return {
                ...response.data,
                items: limitedItems
            };
        } else {
            throw new Error('Ошибка при получении данных от rss2json');
        }
    } catch (error) {
        console.error('Ошибка при получении новостей:', error.message);
        throw error;
    }
}

function getCategoryName(category) {
    const categoryMap = {
        'business': 'Бизнес',
        'economic': 'Экономика',
        'finance': 'Финансы',
        'finances': 'Финансы',
        'politics': 'Политика',
        'auto': 'Автомобили'
    };
    
    return categoryMap[category] || category;
}

app.get('/:count/news/for/:category', async (req, res) => {
    try {
        const { count, category } = req.params;
        
        const newsCount = parseInt(count);
        if (isNaN(newsCount) || newsCount <= 0) {
            return res.status(400).send('Количество новостей должно быть положительным числом');
        }
        
        const validCategories = ['business', 'economic', 'finance', 'finances', 'politics', 'auto'];
        if (!validCategories.includes(category)) {
            return res.status(400).send('Недопустимая категория. Допустимые значения: business, economic, finance, finances, politics, auto');
        }
        
        const newsData = await getNewsFromRSS(category, newsCount);
        const categoryName = getCategoryName(category);
        
        res.render('news', {
            count: newsCount,
            category: categoryName,
            items: newsData.items,
            feed: newsData.feed
        });
        
    } catch (error) {
        console.error('Ошибка:', error.message);
        res.status(500).send('Произошла ошибка при получении новостей');
    }
});

app.get('/yandex/:count/news/for/:category', async (req, res) => {
    try {
        const { count, category } = req.params;
        
        const newsCount = parseInt(count);
        if (isNaN(newsCount) || newsCount <= 0) {
            return res.status(400).send('Количество новостей должно быть положительным числом');
        }
        
        const validCategories = ['business', 'economic', 'finance', 'finances', 'politics', 'auto'];
        if (!validCategories.includes(category)) {
            return res.status(400).send('Недопустимая категория. Допустимые значения: business, economic, finance, finances, politics, auto');
        }
        
        const newsData = await getNewsFromRSS(category, newsCount);
        const categoryName = getCategoryName(category);
        
        res.render('news', {
            count: newsCount,
            category: categoryName,
            items: newsData.items,
            feed: newsData.feed
        });
        
    } catch (error) {
        console.error('Ошибка:', error.message);
        res.status(500).send('Произошла ошибка при получении новостей');
    }
});

app.get('/', (req, res) => {
    res.send(`
        <h1>Сервис новостей Ведомости</h1>
        <p>Используйте следующие URL-адреса для получения новостей:</p>
        <ul>
            <li><a href="/5/news/for/business">/5/news/for/business</a> - 5 новостей о бизнесе</li>
            <li><a href="/10/news/for/economic">/10/news/for/economic</a> - 10 новостей об экономике</li>
            <li><a href="/3/news/for/finances">/3/news/for/finances</a> - 3 новости о финансах</li>
            <li><a href="/7/news/for/politics">/7/news/for/politics</a> - 7 новостей о политике</li>
            <li><a href="/yandex/5/news/for/auto">/yandex/5/news/for/auto</a> - 5 новостей об автомобилях</li>
        </ul>
    `);
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});