package com.example.pokercalculator

import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.rules.Timeout
import java.util.Locale
import kotlin.random.Random

class CalcTest {

    /** Gdyby obliczenia znów się zawieszały, test ma się nie udać, a nie trwać bez końca. */
    @get:Rule
    val timeout: Timeout = Timeout.seconds(10)

    private val systemLocale: Locale = Locale.getDefault()

    @Before
    fun setUp() {
        Locale.setDefault(Locale.US) // kropka w kwotach niezależnie od języka komputera
    }

    @After
    fun tearDown() {
        Locale.setDefault(systemLocale)
    }

    /** To, co po naciśnięciu "Oblicz" pokazuje MainActivity: gracze A, B, C… z podanymi wynikami. */
    private fun calculate(cost: List<Double>, rebuy: List<Int> = cost.map { 0 }, rebuyValue: Int = 50): List<String> {
        val costs = calculateCosts(cost, rebuy, rebuyValue)
        val message = checkValues(costs)
        if (message.isNotEmpty()) return listOf(message)
        return calculateTransfers(cost.indices.map { ('A' + it).toString() }, costs)
    }

    @Test
    fun wholeAmounts_workAsBefore() {
        assertEquals(listOf("C daje 10.00zł dla B"), calculate(listOf(50.0, 60.0, 40.0)))
        // Gra ze zrzutu ekranu w README
        assertEquals(
            listOf("F daje 90.00zł dla E", "F daje 40.00zł dla A", "D daje 30.00zł dla C", "B daje 10.00zł dla A"),
            calculate(listOf(150.0, 40.0, 80.0, 120.0, 140.0, 20.0), rebuy = listOf(1, 0, 0, 2, 0, 2))
        )
    }

    @Test
    fun amountsWithGrosze_doNotFreeze() {
        val transfers = listOf("C daje 0.20zł dla B", "C daje 0.10zł dla A")
        assertEquals(transfers, calculate(listOf(50.10, 50.20, 49.70)))
        assertEquals(transfers, calculate(listOf(0.10, 0.20, -0.30), rebuyValue = 0)) // rebuy wyłączony
    }

    @Test
    fun wrongSum_isReported() {
        assertEquals(listOf("Niepoprawny Wynik, brakuje 10.00zł."), calculate(listOf(60.0, 50.0)))
        assertEquals(listOf("Niepoprawny Wynik, jest ponad 12.50zł."), calculate(listOf(50.0, 37.5)))
        assertEquals(listOf("Niepoprawny Wynik, brakuje 0.01zł."), calculate(listOf(50.01, 50.0)))
    }

    @Test
    fun everyoneAtZero_hasNoTransfers() {
        assertEquals(listOf("Wszyscy wychodzą na zero"), calculate(listOf(50.0, 50.0)))
    }

    @Test
    fun noPlayers_isReported() {
        assertEquals(listOf("Nie ma graczy"), calculate(emptyList()))
    }

    @Test
    fun polishPhone_showsComma() {
        Locale.setDefault(Locale.forLanguageTag("pl-PL"))
        assertEquals(listOf("B daje 0,10zł dla A"), calculate(listOf(50.10, 49.90)))
    }

    @Test
    fun amounts_areRoundedToGrosze() {
        val amounts = mapOf(50.1 to 5010L, 0.29 to 29L, 1.005 to 100L, -0.05 to -5L, 0.0 to 0L)
        for ((amount, grosze) in amounts) assertEquals("$amount", grosze, toGrosze(amount))
    }

    @Test
    fun randomGames_leaveEveryoneAtZero() {
        val random = Random(1)
        val line = Regex("(.) daje (.+)zł dla (.)")
        repeat(5000) {
            // Wyniki co do grosza, wejście za 50 i do trzech dokupień
            val left = MutableList(random.nextInt(2, 11)) { random.nextLong(-5000, 5001) }
            left[0] -= left.sum()
            if (left.all { it == 0L }) return@repeat
            val rebuy = left.map { random.nextInt(4) }
            val cost = left.zip(rebuy) { grosze, count -> (grosze + 5000 * (1 + count)) / 100.0 }

            val transfers = calculate(cost, rebuy)
            for (transfer in transfers) {
                val (from, amount, to) = line.matchEntire(transfer)!!.destructured
                left[from[0] - 'A'] += toGrosze(amount.toDouble())
                left[to[0] - 'A'] -= toGrosze(amount.toDouble())
            }
            assertTrue("$cost, rebuy $rebuy: $transfers", left.all { it == 0L } && transfers.size < left.size)
        }
    }
}
