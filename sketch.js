
var gameChar_x;
var gameChar_y;
var floorPos_y;
var cameraPosX;

var isLeft;
var isRight;
var isFalling;
var isPlummeting;

var trees_x;
var clouds;
var mountains;
var canyons;
var collectables;

var game_score;
var lives;
var flagpole;
var verticalSpeed;

function setup()
{
    createCanvas(1024, 576);
    floorPos_y = height * 0.75;
    lives = 3;
    game_score = 0;
    startGame();
}

function startGame()
{
    gameChar_x = width / 2;
    gameChar_y = floorPos_y;

    cameraPosX = 0;
    verticalSpeed = 0;

    isLeft = false;
    isRight = false;
    isFalling = false;
    isPlummeting = false;

    // Tree positions
    trees_x = [100, 300, 650, 950, 1250,
               1600, 1900, 2250, 2600, 2900];

    // Cloud objects
    clouds = [
        {x: 100, y: 90, size: 70},
        {x: 450, y: 130, size: 90},
        {x: 800, y: 80, size: 65},
        {x: 1200, y: 100, size: 80},
        {x: 1700, y: 70, size: 100},
        {x: 2200, y: 120, size: 75},
        {x: 2800, y: 80, size: 90}
    ];

    // Mountain objects
    mountains = [
        {x: 150, size: 250},
        {x: 600, size: 300},
        {x: 1100, size: 260},
        {x: 1600, size: 320},
        {x: 2100, size: 280},
        {x: 2700, size: 350}
    ];

    // Canyon objects
    canyons = [
        {x: 750, width: 100},
        {x: 1400, width: 120},
        {x: 2100, width: 110}
    ];

    // Collectable objects
    collectables = [
        {x: 600, y: floorPos_y - 25, isFound: false},
        {x: 1000, y: floorPos_y - 25, isFound: false},
        {x: 1300, y: floorPos_y - 25, isFound: false},
        {x: 1750, y: floorPos_y - 25, isFound: false},
        {x: 2000, y: floorPos_y - 25, isFound: false},
        {x: 2500, y: floorPos_y - 25, isFound: false}
    ];

    flagpole = {
        x: 3000,
        isReached: false
    };

    game_score = 0;
}

function draw()
{
    // Sky and ground
    background(135, 206, 235);

    noStroke();
    fill(65, 155, 65);
    rect(0, floorPos_y, width, height - floorPos_y);

    // Keep the character centred
    cameraPosX = gameChar_x - width / 2;

    push();
    translate(-cameraPosX, 0);

    // Draw clouds
    for (var i = 0; i < clouds.length; i++)
    {
        drawCloud(clouds[i]);
    }

    // Draw mountains
    for (var i = 0; i < mountains.length; i++)
    {
        drawMountain(mountains[i]);
    }

    // Draw trees
    for (var i = 0; i < trees_x.length; i++)
    {
        drawTree(trees_x[i]);
    }

    // Draw and check canyons
    for (var i = 0; i < canyons.length; i++)
    {
        drawCanyon(canyons[i]);

        if (lives > 0 && !flagpole.isReached)
        {
            checkCanyon(canyons[i]);
        }
    }

    // Draw and check collectables
    for (var i = 0; i < collectables.length; i++)
    {
        if (!collectables[i].isFound)
        {
            drawCollectable(collectables[i]);

            if (lives > 0 && !flagpole.isReached)
            {
                checkCollectable(collectables[i]);
            }
        }
    }

    drawFlagpole();
    drawCharacter();

    pop();

    // Display score and lives
    fill(255);
    stroke(0);
    strokeWeight(2);
    textSize(22);
    textAlign(LEFT);
    text("Score: " + game_score, 20, 35);
    text("Lives: " + lives, 20, 65);
    noStroke();

    // Game over screen
    if (lives <= 0)
    {
        showMessage("GAME OVER");
        return;
    }

    // Winning screen
    if (flagpole.isReached)
    {
        showMessage("LEVEL COMPLETE!");
        return;
    }

    // Character movement
    if (!isPlummeting)
    {
        if (isLeft)
        {
            gameChar_x -= 5;
        }

        if (isRight)
        {
            gameChar_x += 5;
        }

        gameChar_x = max(0, gameChar_x);
    }

    // Gravity and jumping
    if (isPlummeting)
    {
        gameChar_y += 9;
    }
    else if (gameChar_y < floorPos_y || verticalSpeed < 0)
    {
        gameChar_y += verticalSpeed;
        verticalSpeed += 0.65;
        isFalling = true;

        if (gameChar_y >= floorPos_y)
        {
            gameChar_y = floorPos_y;
            verticalSpeed = 0;
            isFalling = false;
        }
    }

    checkPlayerDie();
    checkFlagpole();
}

// Draw a tree using its world position
function drawTree(x)
{
    noStroke();

    fill(115, 75, 40);
    rect(x - 12, floorPos_y - 100, 24, 100);

    fill(25, 115, 45);
    triangle(x - 65, floorPos_y - 60,
             x, floorPos_y - 190,
             x + 65, floorPos_y - 60);

    fill(35, 145, 55);
    triangle(x - 50, floorPos_y - 110,
             x, floorPos_y - 220,
             x + 50, floorPos_y - 110);
}

// Draw a cloud using its object properties
function drawCloud(cloud)
{
    noStroke();
    fill(255);

    ellipse(cloud.x, cloud.y,
            cloud.size, cloud.size * 0.6);

    ellipse(cloud.x + cloud.size * 0.4,
            cloud.y - 15,
            cloud.size, cloud.size * 0.8);

    ellipse(cloud.x + cloud.size * 0.8,
            cloud.y,
            cloud.size, cloud.size * 0.6);
}

// Draw mountains and snow
function drawMountain(mountain)
{
    var x = mountain.x;
    var s = mountain.size;

    noStroke();
    fill(125, 135, 150);

    triangle(x - s / 2, floorPos_y,
             x, floorPos_y - s,
             x + s / 2, floorPos_y);

    fill(245);

    triangle(x - s * 0.15, floorPos_y - s * 0.7,
             x, floorPos_y - s,
             x + s * 0.15, floorPos_y - s * 0.7);
}

// Draw canyon
function drawCanyon(canyon)
{
    noStroke();

    fill(85, 55, 40);
    rect(canyon.x, floorPos_y,
         canyon.width, height - floorPos_y);

    fill(40, 35, 35);
    rect(canyon.x + 10, floorPos_y,
         canyon.width - 20, height - floorPos_y);
}

// Check whether the character falls into a canyon
function checkCanyon(canyon)
{
    if (gameChar_x > canyon.x &&
        gameChar_x < canyon.x + canyon.width &&
        gameChar_y >= floorPos_y)
    {
        isPlummeting = true;
    }
}

// Draw a golden coin
function drawCollectable(item)
{
    stroke(190, 130, 0);
    strokeWeight(3);
    fill(255, 215, 0);
    ellipse(item.x, item.y, 30, 30);

    noStroke();
    fill(255, 240, 120);
    ellipse(item.x - 5, item.y - 5, 8, 12);
}

// Check whether a coin has been collected
function checkCollectable(item)
{
    if (dist(gameChar_x, gameChar_y - 20,
             item.x, item.y) < 30)
    {
        item.isFound = true;
        game_score++;
    }
}

// Draw the player
function drawCharacter()
{
    push();
    translate(gameChar_x, gameChar_y);

    noStroke();

    // Legs
    fill(40, 55, 100);

    if (isFalling || isPlummeting)
    {
        rect(-12, -18, 9, 13);
        rect(3, -18, 9, 13);
    }
    else if (isLeft || isRight)
    {
        var step = sin(frameCount * 0.3) * 7;
        rect(-12 + step, -18, 9, 18);
        rect(3 - step, -18, 9, 18);
    }
    else
    {
        rect(-12, -18, 9, 18);
        rect(3, -18, 9, 18);
    }

    // Body
    fill(220, 65, 65);
    rect(-15, -45, 30, 28, 5);

    // Head
    fill(240, 190, 145);
    ellipse(0, -57, 28, 28);

    // Hair
    fill(55, 35, 25);
    arc(0, -62, 29, 22, PI, TWO_PI);

    // Eyes change with direction
    fill(0);

    if (isLeft)
    {
        ellipse(-8, -57, 4, 5);
        ellipse(-1, -57, 4, 5);
    }
    else if (isRight)
    {
        ellipse(1, -57, 4, 5);
        ellipse(8, -57, 4, 5);
    }
    else
    {
        ellipse(-5, -57, 4, 5);
        ellipse(5, -57, 4, 5);
    }

    pop();
}

// Draw the finish flag
function drawFlagpole()
{
    stroke(180);
    strokeWeight(5);

    line(flagpole.x, floorPos_y,
         flagpole.x, floorPos_y - 180);

    noStroke();
    fill(230, 50, 50);

    if (flagpole.isReached)
    {
        rect(flagpole.x, floorPos_y - 180, 55, 35);
    }
    else
    {
        rect(flagpole.x, floorPos_y - 60, 55, 35);
    }
}

// Check whether the player reaches the finish
function checkFlagpole()
{
    if (lives > 0 && !isPlummeting &&
        abs(gameChar_x - flagpole.x) < 20)
    {
        flagpole.isReached = true;
    }
}

// Reduce lives when the player falls
function checkPlayerDie()
{
    if (gameChar_y > height + 50)
    {
        lives--;

        if (lives > 0)
        {
            gameChar_x = width / 2;
            gameChar_y = floorPos_y;
            verticalSpeed = 0;

            isPlummeting = false;
            isFalling = false;
            isLeft = false;
            isRight = false;
        }
    }
}

// Display end-of-game message
function showMessage(message)
{
    noStroke();
    fill(0, 0, 0, 170);
    rect(0, 0, width, height);

    fill(255);
    textAlign(CENTER);
    textSize(45);
    text(message, width / 2, height / 2);

    textSize(22);
    text("Final score: " + game_score,
         width / 2, height / 2 + 45);

    text("Press R to restart",
         width / 2, height / 2 + 85);
}

// Keyboard controls
function keyPressed()
{
    if (key === 'r' || key === 'R')
    {
        lives = 3;
        startGame();
    }

    if (lives <= 0 || flagpole.isReached)
    {
        return;
    }

    if (keyCode === LEFT_ARROW || key === 'a')
    {
        isLeft = true;
    }

    if (keyCode === RIGHT_ARROW || key === 'd')
    {
        isRight = true;
    }

    if ((keyCode === 32 || keyCode === UP_ARROW) &&
        !isFalling && !isPlummeting)
    {
        verticalSpeed = -13;
        isFalling = true;
    }

    return false;
}

function keyReleased()
{
    if (keyCode === LEFT_ARROW || key === 'a')
    {
        isLeft = false;
    }

    if (keyCode === RIGHT_ARROW || key === 'd')
    {
        isRight = false;
    }

    return false;
}

