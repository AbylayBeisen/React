import { createSelector } from "@reduxjs/toolkit";

export const selectCarsState = (state) => state.cars;
export const selectCarsList = (state) => state.cars.items;
export const selectCarsTotalPages = (state) => state.cars.totalPages;
export const selectCarsStatus = (state) => state.cars.status;
export const selectCarsError = (state) => state.cars.error;
export const selectSelectedCar = (state) => state.cars.selectedCar;
export const selectDetailStatus = (state) => state.cars.detailStatus;
export const selectDetailError = (state) => state.cars.detailError;

export const selectFiltersState = (state) => state.filters;
export const selectGarageCars = (state) => state.garage.cars;

export const selectGarageCarIds = createSelector(
  [selectGarageCars],
  (garageCars) => new Set(garageCars.map((car) => String(car.id)))
);

export const selectCarsWithGarageFlag = createSelector(
  [selectCarsList, selectGarageCarIds],
  (cars, garageIdsSet) =>
    cars.map((car) => ({
      ...car,
      inGarage: garageIdsSet.has(String(car.id)),
    }))
);
export const selectCatalogStats = createSelector(
  [selectCarsList],
  (cars) => {
    const totalCars = cars.length;
    if (!totalCars) {
      return {
        totalCars: 0,
        avgSpeed: 0,
        avgHp: 0,
        latestCars: [],
      };
    }

    const totalSpeed = cars.reduce((acc, car) => acc + (Number(car.topSpeed) || 0), 0);
    const totalHp = cars.reduce((acc, car) => acc + (Number(car.hp) || 0), 0);

    return {
      totalCars,
      avgSpeed: Math.round(totalSpeed / totalCars),
      avgHp: Math.round(totalHp / totalCars),
      latestCars: cars.slice(0, 3),
    };
  }
);