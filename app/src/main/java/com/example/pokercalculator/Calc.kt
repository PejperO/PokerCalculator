package com.example.pokercalculator

import kotlin.math.min
import kotlin.math.roundToLong

/*
 * Rozliczenie gry, bez dostępu do ekranu, żeby dało się je sprawdzić w testach.
 *
 * Kwoty są tu w groszach, jako liczby całkowite. W Double po odejmowaniu zostają resztki rzędu 1e-15
 * (np. 50.10 - 50), więc wyniki nigdy nie schodziły równo do zera i aplikacja się zawieszała.
 */

/** 50.1 to 5010 groszy. */
fun toGrosze(amount: Double): Long = (amount * 100).roundToLong()

/** Wyniki w groszach po odjęciu wejścia i dokupień. Gdy rebuy jest wyłączony, [rebuyValue] to 0. */
fun calculateCosts(cost: List<Double>, rebuy: List<Int>, rebuyValue: Int): List<Long> =
    cost.zip(rebuy) { amount, count -> toGrosze(amount) - rebuyValue * 100L * (1 + count) }

/** Suma wszystkich wyników musi wyjść zero. Pusty tekst oznacza, że się zgadza. */
fun checkValues(costs: List<Long>): String {
    val sum = costs.sum()
    return when {
        sum > 0 -> "Niepoprawny Wynik, brakuje ${money(sum)}."
        sum < 0 -> "Niepoprawny Wynik, jest ponad ${money(-sum)}."
        else -> ""
    }
}

/** Największy dług spłaca największą wygraną, aż wszyscy będą na zero. */
fun calculateTransfers(people: List<String>, costs: List<Long>): List<String> {
    if (people.isEmpty()) return listOf("Nie ma graczy")

    val result = mutableListOf<String>()
    val balances = people.zip(costs) { name, cost -> Balance(name, cost) }.toMutableList()
    // Po każdym przelewie ktoś jest już na zero, więc przelewów jest zawsze mniej niż graczy
    repeat(balances.size - 1) {
        balances.sortByDescending { it.cost }
        val top = balances.first()
        val bottom = balances.last()
        val amount = min(top.cost, -bottom.cost)
        if (amount > 0) {
            result.add("${bottom.name} daje ${money(amount)} dla ${top.name}")
            top.cost -= amount
            bottom.cost += amount
        }
    }
    return result.ifEmpty { listOf("Wszyscy wychodzą na zero") }
}

/** Ile gracz ma jeszcze do odebrania, a z minusem: do oddania. */
private class Balance(val name: String, var cost: Long)

/** Kropka albo przecinek, zależnie od języka telefonu. */
private fun money(grosze: Long) = "%.2fzł".format(grosze / 100.0)
