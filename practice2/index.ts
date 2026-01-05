const canvas = document.querySelector('#canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(1, Math.round(rect.width));
    const cssH = Math.max(1, Math.round(rect.height));

    const needResize = canvas.width !== cssW * dpr || canvas.height !== cssH * dpr;
    if (needResize) {
        canvas.width = cssW * dpr;
        canvas.height = cssH * dpr;
        ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    return {
        cssW, cssH, dpr
    }
}

function r2d(radians: number) {
    return radians * (180 / Math.PI);
}

function d2r(degrees: number) {
    return degrees * (Math.PI / 180);
}

function distance(x1: number, y1: number, x2: number, y2: number) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
}

resizeCanvas()

class Snake {
    x: number = 100
    y: number = 100
    body: Array<{ x: number, y: number, deg: number }> = []
    speed: number = 1
    direction: number
    game: Game

    isPlayer: boolean

    constructor(game: Game, isPlayer: boolean = false) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;

        for (let i = 0; i < 5; i++) {
            this.body.push({
                x,
                y: y + this.step * i,
                deg: 90
            })
        }

        this.game = game
        this.isPlayer = isPlayer

        this.direction = Math.random() < 0.5 ? 1 : -1;
    }

    get bodyRadius() {
        return 8 + 0.2 * this.body.length;
    }

    get head() {
        return this.body[this.body.length - 1];
    }

    get step() {
        return (this.bodyRadius / 2) * this.speed;
    }

    randomForwardRadian(): number {

        if (this.isPlayer) {
            const { x, y } = this.game.pointer
            const [cx, cy] = [canvas.width / 2, canvas.height / 2]
            const rad = Math.atan2(y - cy, x - cx);
            return rad;
        } else {

            let degree = this.head.deg;

            // 1/3 的概率會轉向 0 ~ 10 度
            if (Math.random() < 0.33) {
                degree = (degree + Math.random() * 10 * this.direction) % 360;
            }

            // 1/10 的概率轉向 -45 ~ 45 度
            if (Math.random() < 0.1) {
                degree = (degree + Math.random() * 90 - 45) % 360;
            }

            if (Math.random() < 0.05) {
                this.direction = -this.direction;
            }
            return d2r(degree);
        }
    }

    collideWithSnake() {

        this.game.snakes.filter(snake => snake !== this).forEach(snake => {
            snake.body.forEach(segment => {
                const dist = distance(this.head.x, this.head.y, segment.x, segment.y);
                if (dist < this.bodyRadius) {

                    this.body.forEach((_, index) => {
                        this.game.foods.push({
                            x: this.body[index].x,
                            y: this.body[index].y,
                        })
                    })

                    this.body = []

                    const x = Math.random() * canvas.width;
                    const y = Math.random() * canvas.height;

                    for (let i = 0; i < 5; i++) {
                        this.body.push({
                            x,
                            y: y + this.step * i,
                            deg: 90
                        })
                    }
                }
            })
        })
    }

    collideWithFood(): void {
        this.game.foods.forEach((food, index) => {
            const dist = distance(this.head.x, this.head.y, food.x, food.y);
            if (dist < this.bodyRadius) {
                this.game.foods.splice(index, 1);
                // Grow the snake
                const newSegment = {
                    x: this.head.x,
                    y: this.head.y,
                    deg: this.head.deg
                };
                this.body.unshift(newSegment);
                return
            }
        })
    }

    move() {
        const rad = this.randomForwardRadian();
        const newHead = {
            x: this.head.x + this.step * Math.cos(rad),
            y: this.head.y + this.step * Math.sin(rad),
            deg: r2d(rad)
        }
        this.body.push(newHead)
        this.body.shift()
    }

    update() {
        this.collideWithSnake()
        this.collideWithFood()
        this.move()
    }

    render() {
        ctx.font = `${this.bodyRadius * 2}px serif`;
        this.body.forEach(({ x, y, deg }) => {
            // x -= this.game.viewOffset.x;
            // y -= this.game.viewOffset.y;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(d2r(deg));
            ctx.beginPath();
            ctx.fillText("🤣", 0, 0);
            ctx.restore();
        });
    }
}

class Game {

    foods: Array<{ x: number, y: number }> = []
    snakes: Snake[] = []
    pointer: { x: number, y: number } = { x: 0, y: 0 }
    player: Snake

    // get viewOffset() {
    //     return {
    //         x: this.player.head.x - canvas.width / 2,
    //         y: this.player.head.y - canvas.height / 2,
    //     }
    // }

    constructor() {

        this.player = new Snake(this, true)

        this.init()

        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            this.pointer.x = e.clientX - rect.left;
            this.pointer.y = e.clientY - rect.top;
        })

        canvas.addEventListener('mousedown', () => {
            this.player.speed = 1.5
        })

        canvas.addEventListener('mouseup', () => {
            this.player.speed = 1
        })
    }

    init() {
        this.snakes.push(this.player)
        this.spawnFoods()
        this.spawnSnakes()
    }

    spawnSnakes() {
        for (let i = 0; i < 10; i++) {
            this.snakes.push(new Snake(this))
        }
    }

    spawnFoods() {
        this.foods = []
        for (let i = 0; i < 100; i++) {
            this.foods.push({
                x: Math.random() * canvas.width * 3,
                y: Math.random() * canvas.height * 3,
            })
        }
    }

    renderFood() {
        this.foods.forEach(food => {
            ctx.fillStyle = 'tomato';
            ctx.beginPath();
            ctx.arc(food.x, food.y, 3, 0, Math.PI * 2);
            ctx.fill();
        })
    }

    render() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.translate(
            canvas.width / 2 - this.player.head.x,
            canvas.height / 2 - this.player.head.y
        );

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        this.renderFood()

        this.snakes.forEach(snake => {
            snake.render()
        })

        ctx.restore();
    }

    run() {

        this.snakes.forEach(snake => {
            snake.update()
        })

        this.render()

        requestAnimationFrame(this.run.bind(this))
    }
}

const game = new Game()
game.run()
