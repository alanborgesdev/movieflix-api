import 'dotenv/config';
import express from 'express';
import { PrismaClient } from './generated/prisma/client.js';
import swaggerUI from 'swagger-ui-express';
import swaggerDocument from '../swagger.json' with { type: 'json' };

const port = process.env.PORT || 3000;
const app = express();
const prisma = new PrismaClient();

app.use(express.json());
app.use((req, res, next) => {
    if (process.env.READ_ONLY === 'true' && req.method !== 'GET') {
        return res
            .status(403)
            .send({ message: 'Demonstração somente leitura' });
    }
    next();
});

app.use('/docs', swaggerUI.serve, swaggerUI.setup(swaggerDocument));

app.post('/movies', async (req, res) => {
    const { title, genre_id, language_id, oscar_count, release_date } =
        req.body;

    try {
        // case insesitive - se a busca for feita por john wick ou John wick ou JOHN WICK, o registro vai ser retornado na consulta

        // case sensitive - se buscar por john wick e no banco estiver como John wick, não vai ser retornado na consulta
        const movieWithSameTitle = await prisma.movie.findFirst({
            where: { title: { equals: title, mode: 'insensitive' } },
        });

        if (movieWithSameTitle) {
            return res.status(409).send({
                message: 'Já existe um filme cadastrado com esse título',
            });
        }

        await prisma.movie.create({
            data: {
                title,
                genre_id,
                language_id,
                oscar_count,
                release_date: new Date(release_date),
            },
        });
    } catch (error) {
        return res.status(500).send({ message: 'Falha ao cadastrar um filme' });
    }

    res.status(201).send();
});

app.put('/movies/:id', async (req, res) => {
    // pegar o id do registro que vai ser atualizado
    const id = Number(req.params.id);

    try {
        const movie = await prisma.movie.findUnique({
            where: {
                id,
            },
        });

        if (!movie) {
            return res.status(404).send({ message: 'Filme não encontrado' });
        }

        const data = { ...req.body };
        data.release_date = data.release_date
            ? new Date(data.release_date)
            : undefined;

        // pegar os dados do filme que será atualizado e atulizar ele no prisma
        await prisma.movie.update({
            where: {
                id,
            },
            data: data,
        });
    } catch (error) {
        return res
            .status(500)
            .send({ message: 'Falha ao atualizar o registro do filme' });
    }

    // retornar o status correto informando que o filme foi atualizado
    res.status(200).send();
});

app.delete('/movies/:id', async (req, res) => {
    const id = Number(req.params.id);

    try {
        const movie = await prisma.movie.findUnique({ where: { id } });

        if (!movie) {
            return res
                .status(404)
                .send({ message: 'O filme não foi encontrado' });
        }

        await prisma.movie.delete({ where: { id } });
    } catch (error) {
        return res
            .status(500)
            .send({ message: 'Não foi possível remover o filme' });
    }

    res.status(200).send();
});

app.get('/movies/:genreName', async (req, res) => {
    try {
        const moviesFilteredByGenreName = await prisma.movie.findMany({
            include: {
                genres: true,
                languages: true,
            },
            where: {
                genres: {
                    name: {
                        equals: req.params.genreName,
                        mode: 'insensitive',
                    },
                },
            },
        });

        res.status(200).send(moviesFilteredByGenreName);
    } catch (error) {
        res.status(500).send({ message: 'Falha ao filtrar filmes por gênero' });
    }
});

app.put('/genres/:id', async (req, res) => {
    // 1. pegue o id da URL (lembre do Number)
    const id = Number(req.params.id);
    // 2. pegue o name do corpo (lembre do req.body)
    const { name } = req.body;

    if (Number.isNaN(id)) {
        return res.status(400).send({ message: 'ID inválido' });
    }
    if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).send({ message: 'Nome inválido' });
    }

    try {
        const genre = await prisma.genre.findUnique({
            where: { id },
        });

        if (!genre) {
            return res.status(404).send({ message: 'Gênero não encontrado' });
        }
        const genreWithSameName = await prisma.genre.findFirst({
            where: {
                name: { equals: name, mode: 'insensitive' },
                id: { not: id },
            },
        });

        if (genreWithSameName) {
            return res.status(409).send({
                message: 'Já existe um gênero cadastrado com esse nome',
            });
        }
        await prisma.genre.update({
            where: { id },
            data: { name },
        });
    } catch (error) {
        return res.status(500).send({ message: 'Falha ao atualizar o gênero' });
    }
    res.status(200).send();
});

app.post('/genres', async (req, res) => {
    const { name } = req.body;

    if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).send({ message: 'Nome inválido' });
    }
    try {
        const genreWithSameName = await prisma.genre.findFirst({
            where: {
                name: { equals: name, mode: 'insensitive' },
            },
        });

        if (genreWithSameName) {
            return res.status(409).send({
                message: 'Já existe um gênero cadastrado com esse nome!',
            });
        }
        await prisma.genre.create({
            data: { name },
        });
    } catch (error) {
        return res.status(500).send({ message: 'Falha ao cadastrar o gênero' });
    }
    res.status(201).send();
});

app.get('/genres', async (_, res) => {
    try {
        const genres = await prisma.genre.findMany({
            orderBy: { name: 'asc' },
        });
        res.status(200).send(genres);
    } catch (error) {
        return res.status(500).send({ message: 'Falha ao listar os gêneros' });
    }
});

app.delete('/genres/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
        return res.status(400).send({ message: 'ID inválido' });
    }

    try {
        const genre = await prisma.genre.findUnique({ where: { id } });

        if (!genre) {
            return res
                .status(404)
                .send({ message: 'O gênero não foi encontrado' });
        }

        await prisma.genre.delete({ where: { id } });
    } catch (error) {
        return res
            .status(500)
            .send({ message: 'Não foi possível remover o gênero' });
    }

    res.status(200).send();
});

app.get('/movies', async (req, res) => {
    const sort = req.query.sort ?? 'title';
    const { language } = req.query;

    if (
        language !== undefined &&
        (typeof language !== 'string' || language.trim() === '')
    ) {
        return res.status(400).send({ message: 'Língua inválida' });
    }
    const allowedSorts = ['title', 'release_date', 'oscar_count', 'duration'];
    if (typeof sort !== 'string' || !allowedSorts.includes(sort)) {
        return res.status(400).send({ message: 'Ordenação inválida' });
    }
    try {
        if (language !== undefined) {
            const languageExists = await prisma.language.findFirst({
                where: { name: { equals: language, mode: 'insensitive' } },
            });

            if (!languageExists) {
                return res
                    .status(404)
                    .send({ message: 'Língua não encontrada' });
            }
        }

        const movies = await prisma.movie.findMany({
            where: language
                ? {
                      languages: {
                          name: { equals: language, mode: 'insensitive' },
                      },
                  }
                : {},
            orderBy: { [sort]: 'asc' },
            include: {
                genres: true,
                languages: true,
            },
        });

        const totalMovies = movies.length;
        const moviesWithDuration = movies.filter(
            (movie) => movie.duration !== null
        );
        const totalDuration = moviesWithDuration.reduce(
            (sum, movie) => sum + movie.duration!,
            0
        );
        const averageDuration =
            moviesWithDuration.length === 0
                ? null
                : Number(
                      (totalDuration / moviesWithDuration.length).toFixed(2)
                  );
        res.status(200).send({ movies, totalMovies, averageDuration });
    } catch (error) {
        console.error(error);
        return res.status(500).send({ message: 'Falha ao listar os filmes' });
    }
});

app.listen(port, () => {
    console.log(`Servidor em execução na porta ${port}`);
});
